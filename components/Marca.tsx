import Image from "next/image";
import Link from "next/link";
import { salao } from "@/data/salao";
import { temLogo } from "@/lib/logo";

/** Nome no topo das telas internas. Vira a logo quando /public/logo.png existir. */
export function Marca() {
  return (
    <Link href="/" className="toque font-titulo text-2xl leading-none text-roxo" aria-label={`${salao.nome}, página inicial`}>
      {temLogo ? <Image src="/logo.png" alt="" width={44} height={44} className="size-11 object-contain" /> : salao.nome}
    </Link>
  );
}
