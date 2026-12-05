import { BotaoLink } from "@/components/ui/Botao";
import { Rosacea } from "@/components/art/Organicos";

export default function NotFound() {
  return (
    <section className="wrap flex min-h-[70vh] flex-col items-start justify-center py-20">
      <p className="eyebrow text-muted">Erro 404</p>
      <h1 className="display mt-2 flex items-center text-[clamp(6rem,24vw,20rem)] leading-[0.8]">
        4<Rosacea className="mx-[0.04em] inline-block w-[0.78em] animate-spin-slow" />4
      </h1>
      <p className="mt-6 max-w-lg font-serif text-lede text-cream/85">Esta página saiu de foco. Talvez ela tenha mudado de endereço — ou ainda esteja sendo escrita.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <BotaoLink href="/">Voltar à capa</BotaoLink>
        <BotaoLink href="/busca" variant="outline">
          Buscar no Guia
        </BotaoLink>
      </div>
    </section>
  );
}
