"""Proxy local que corta el origen incluso para peticiones de un service worker."""
from http.client import HTTPConnection
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Event, Thread
from urllib.parse import urlsplit


class ServidorProxy(ThreadingHTTPServer):
    # Igual que en servidor_qa.py: con la cola de 5 se descartan conexiones simultáneas.
    request_queue_size = 256


class RedQA:
    def __init__(self, destino):
        origen = urlsplit(destino)
        assert origen.scheme == "http" and origen.hostname in ("127.0.0.1", "localhost")
        cortada = self.cortada = Event()
        self.rechazos = 0

        class Proxy(BaseHTTPRequestHandler):
            def log_message(self, *_):
                pass

            def reenviar(self):
                if cortada.is_set():
                    self.server.red.rechazos += 1
                    self.send_response(503)
                    self.send_header("Content-Length", "0")
                    self.end_headers()
                    return
                upstream = HTTPConnection(origen.hostname, origen.port, timeout=15)
                try:
                    largo = int(self.headers.get("Content-Length", 0))
                    datos = self.rfile.read(largo) if largo else None
                    salto = {"connection", "transfer-encoding", "content-length", "accept-encoding"}
                    cabeceras = {k: v for k, v in self.headers.items() if k.lower() not in salto}
                    upstream.request(self.command, self.path, body=datos, headers=cabeceras)
                    respuesta = upstream.getresponse()
                    cuerpo = respuesta.read()
                    self.send_response_only(respuesta.status)
                    for k, v in respuesta.getheaders():
                        if k.lower() not in salto:
                            self.send_header(k, v)
                    self.send_header("Content-Length", str(len(cuerpo)))
                    self.end_headers()
                    self.wfile.write(cuerpo)
                except (BrokenPipeError, ConnectionResetError):
                    pass
                finally:
                    upstream.close()

            do_GET = do_POST = reenviar

        self.servidor = ServidorProxy(("127.0.0.1", 0), Proxy)
        self.servidor.red = self
        self.hilo = Thread(target=self.servidor.serve_forever, daemon=True)

    def __enter__(self):
        self.hilo.start()
        return self

    def __exit__(self, *_):
        self.servidor.shutdown()
        self.servidor.server_close()
        self.hilo.join()

    @property
    def url(self):
        return "http://127.0.0.1:" + str(self.servidor.server_port)
