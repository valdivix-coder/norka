// next/link dentro del teléfono de prueba.
import type {AnchorHTMLAttributes,MouseEvent} from "react";
import {useRouter} from "./navegacion";
type Props=Omit<AnchorHTMLAttributes<HTMLAnchorElement>,"href">&{href:string;prefetch?:boolean;onNavigate?:(e:{preventDefault():void})=>void};
export default function Link({href,prefetch,onNavigate,onClick,...resto}:Props){
 const router=useRouter();void prefetch;
 return <a {...resto} href={href} onClick={(e:MouseEvent<HTMLAnchorElement>)=>{
  onClick?.(e);if(e.defaultPrevented)return;
  e.preventDefault();let detenida=false;onNavigate?.({preventDefault(){detenida=true;}});
  if(!detenida)router.push(href);
 }}/>;
}
