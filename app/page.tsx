import Image from "next/image";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { FioDourado } from "@/components/FioDourado";
import { Icone } from "@/components/Icones";
import { Rodape } from "@/components/Rodape";
import { categorias, profissionais, salao, servicos } from "@/data/salao";
import { formatarPreco, juntar } from "@/lib/formato";
import { temLogo } from "@/lib/logo";
import { formatarDuracao } from "@/lib/tempo";

const externo = { target: "_blank", rel: "noopener noreferrer" } as const;

export default function Pagina() {
  return (
    <>
      <header className="no-roxo relative overflow-hidden bg-roxo text-white">
        <div className="mx-auto flex max-w-5xl justify-end px-5 pt-2">
          <Link href="/painel" className="toque gap-1 text-sm font-medium underline decoration-dourado underline-offset-4">
            Ver o painel da dona <Icone nome="seta" className="size-4" />
          </Link>
        </div>

        <div className="mx-auto max-w-5xl px-5 pt-6 sm:pt-12">
          <h1>
            {temLogo ? (
              <Image src="/logo.png" alt={salao.nomeCompleto} width={176} height={176} priority className="size-40 object-contain sm:size-44" />
            ) : (
              <>
                <span className="block font-titulo text-[clamp(4rem,20vw,8.5rem)] leading-[0.95] tracking-[-0.02em]">{salao.nome}</span>
                <span className="mt-3 block text-lg text-roxo-claro sm:text-xl">{salao.complemento}</span>
              </>
            )}
          </h1>
        </div>

        <FioDourado className="my-3 h-20 sm:my-4 sm:h-32" />

        <div className="mx-auto max-w-5xl px-5 pb-10 sm:pb-16">
          <p className="max-w-[24ch] font-titulo text-[1.75rem] leading-tight sm:text-4xl">
            Escolha o serviço, o dia e quem vai cuidar de você.
          </p>
          <Link href="/agendar" className="botao botao-branco mt-6 w-full text-lg sm:w-auto sm:px-8">
            Agendar horário
          </Link>
          <a href={salao.mapa} {...externo} className="mt-3 flex min-h-11 items-center gap-2 text-roxo-claro sm:w-fit">
            <Icone nome="estrela" className="size-5 text-dourado" />
            <span>
              <strong className="font-semibold text-white">{salao.google.nota}</strong>{" "}
              <span className="underline decoration-dourado underline-offset-4">no Google, {salao.google.avaliacoes} avaliações</span>
              <span className="block text-sm">em {salao.google.referencia}</span>
            </span>
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5">
        <section aria-labelledby="servicos" className="pt-12 sm:pt-20">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 id="servicos" className="font-titulo text-4xl">Serviços</h2>
            <p className="text-sm text-suave">Valores ilustrativos</p>
          </div>
          <p className="mt-2 text-suave">Toque em um serviço para marcar.</p>

          {categorias.map((categoria) => (
            <div key={categoria} className="mt-8 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-8">
              <h3 className="font-titulo text-2xl text-roxo sm:pt-3">{categoria}</h3>
              <ul className="mt-1 divide-y divide-linha border-y border-linha sm:mt-0">
                {servicos.filter((s) => s.categoria === categoria).map((s) => (
                  <li key={s.id}>
                    <Link href={`/agendar?servico=${s.id}`} className="-mx-2 flex min-h-16 items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-lilas active:bg-lilas">
                      <span className="flex-1">
                        <span className="block text-lg font-medium">{s.nome}</span>
                        <span className="text-sm text-suave">{formatarDuracao(s.duracao)}</span>
                      </span>
                      <span className="text-lg tabular-nums">{formatarPreco(s.preco)}</span>
                      <Icone nome="seta" className="size-5 text-roxo" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section aria-labelledby="equipe" className="pt-16 sm:pt-24">
          <h2 id="equipe" className="font-titulo text-4xl">Quem cuida de você</h2>
          <ul className="mt-6 grid gap-x-10 gap-y-6 sm:grid-cols-2">
            {profissionais.map((p) => (
              <li key={p.id} className="flex items-center gap-4">
                <Avatar iniciais={p.iniciais} className="size-14 text-lg" />
                <div>
                  <h3 className="text-lg font-semibold">{p.nome}</h3>
                  <p className="text-suave">
                    {juntar(servicos.filter((s) => p.servicoIds.includes(s.id)).map((s) => s.nome))}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="visita" className="mt-16 rounded-2xl bg-lilas px-5 py-8 sm:mt-24 sm:p-12">
          <h2 id="visita" className="font-titulo text-4xl">Venha nos visitar</h2>
          <dl className="mt-6 grid gap-6 sm:grid-cols-3 sm:gap-10">
            <div>
              <dt className="text-sm text-suave">Horário</dt>
              <dd className="mt-1 text-lg">
                Terça a sábado, 9h às 19h
                <span className="block text-base text-suave">Fechado domingo e segunda</span>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-suave">Endereço</dt>
              <dd className="mt-1 text-lg">
                {salao.endereco.linha1}
                <span className="block text-base">{salao.endereco.linha2}</span>
                <a href={salao.mapa} {...externo} className="elo toque text-base">Abrir no mapa</a>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-suave">Contato</dt>
              <dd className="mt-1 text-lg">
                <a href={salao.whatsapp.link} {...externo} className="elo toque">WhatsApp {salao.whatsapp.texto}</a>
                <br />
                <a href={salao.telefone.link} className="elo toque">Telefone {salao.telefone.texto}</a>
              </dd>
            </div>
          </dl>
        </section>
      </main>

      <div className="pb-24 sm:pb-0">
        <Rodape>
          <Link href="/painel" className="elo toque mb-2">Ver o painel da dona</Link>
        </Rodape>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-linha bg-papel px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden">
        <Link href="/agendar" className="botao botao-roxo w-full">Agendar</Link>
      </div>
    </>
  );
}
