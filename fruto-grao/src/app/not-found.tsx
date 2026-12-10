import Link from "next/link";

export default function NotFound() {
  return (
    <section className="paper grid min-h-[80vh] place-items-center px-5 pt-24 text-center">
      <div>
        <p className="eyebrow text-brasa">Erro 404</p>
        <h1 className="display mt-3 text-[clamp(4rem,14vw,11rem)]">Saiu da<br /><span className="outline-text">estrada.</span></h1>
        <p className="mt-5 text-lg text-torra/70">Essa página não existe. Bora voltar pro caminho do café?</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="btn btn-dark">Início</Link>
          <Link href="/loja" className="btn btn-primary">Comprar meu café</Link>
        </div>
      </div>
    </section>
  );
}
