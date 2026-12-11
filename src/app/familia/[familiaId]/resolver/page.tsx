import { CalmaVacia } from '@/components/interfaz/CalmaVacia';
import { notFound, redirect } from 'next/navigation';
import { resolverDeFamilia } from '@/lib/familia/resolver';
import { esUuid } from '@/core/usecases/personas-reales';
import { SesionInvalida } from '@/core/domain/cuenta';
import { FueraDeFamilia } from '@/core/domain/familia';
import { NoEsIntegrante } from '@/core/domain/integrante';
import { ResolverFamilia } from '@/components/familia/ResolverFamilia';
import { resolver as m } from '@/mensajes/es-CL';
export const metadata = { title: m.titulo };
export default async function Page({ params }: {
    params: Promise<{
        familiaId: string;
    }>;
}) {
    const { familiaId } = await params;
    if (!esUuid(familiaId))
        notFound();
    let datos;
    try {
        datos = await resolverDeFamilia(familiaId);
    }
    catch (e) {
        if (e instanceof SesionInvalida)
            redirect('/entrar');
        if (e instanceof FueraDeFamilia || e instanceof NoEsIntegrante)
            notFound();
        throw e;
    }
    return <ResolverFamilia key={familiaId+":"+datos.cuentaId} calma={<CalmaVacia />} familiaId={familiaId} datos={datos}/>;
}
