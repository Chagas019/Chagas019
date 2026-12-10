import { site } from "@/data/site";

const icon = {
  torra: (
    <svg viewBox="0 0 48 48" className="size-12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 20h28v8a14 14 0 0 1-28 0z" />
      <path d="M38 23h3a4 4 0 0 1 0 8h-4" />
      <path d="M18 8c-2 3 2 5 0 8M24 6c-2 3 2 5 0 8M30 8c-2 3 2 5 0 8" />
      <path d="M8 42h32" />
    </svg>
  ),
  moagem: (
    <svg viewBox="0 0 48 48" className="size-12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 20h20l-3 22H17z" />
      <path d="M12 20h24M24 20v-6M24 14h10" />
      <circle cx="34" cy="14" r="2" />
      <path d="M20 30h8" />
    </svg>
  ),
  arabica: (
    <svg viewBox="0 0 48 48" className="size-12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <ellipse cx="24" cy="24" rx="12" ry="17" transform="rotate(30 24 24)" />
      <path d="M29 9c-8 6 2 12-6 18s0 11-4 13" />
    </svg>
  ),
};

const steps = [
  { k: "torra", title: "Torra própria", text: "Torra própria em pequenos lotes, na nossa torrefação em Orizânia-MG.", tone: "bg-torra text-creme" },
  { k: "moagem", title: "Moído na hora", text: "Moemos só depois do seu pedido, na espessura do seu método. Nada vai moído sem você escolher.", tone: "bg-brasa text-torra" },
  { k: "arabica", title: "100% arábica", text: "Café 100% arábica das Matas de Minas, em grão ou moído, enviado para todo o Brasil.", tone: "bg-torra text-creme" },
] as const;

export function Process() {
  return (
    <section className="relative bg-kraft py-20 md:py-28" aria-labelledby="processo">
      <div className="mx-auto max-w-[1240px] px-5 md:px-8">
        <div className="grid gap-6 md:grid-cols-2 md:items-end">
          <h2 id="processo" className="text-[clamp(2.2rem,4.6vw,3.8rem)] font-extrabold uppercase leading-[0.95] tracking-tight text-torra">
            Muito mais <br />que café.
          </h2>
          <p className="max-w-md leading-relaxed text-torra/70 md:justify-self-end">
            Há mais de 7 anos torrando café pra quem não fica parado, na {site.address.road}, km {site.address.km}. Quem passa pela estrada conhece o
            cafezinho grátis mais famoso do Brasil; quem está longe recebe em casa.
          </p>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <article key={s.k} className={`group rounded-[1.75rem] p-8 transition-transform duration-500 hover:-translate-y-2 ${s.tone}`}>
              {icon[s.k]}
              <h3 className="mt-10 text-2xl font-bold uppercase tracking-tight">{s.title}</h3>
              <p className="mt-3 text-sm leading-relaxed opacity-80">{s.text}</p>
            </article>
          ))}
        </div>
      </div>
      {/* selo giratório */}
      <a href="#sabores" className="absolute -bottom-14 left-1/2 z-10 grid size-28 -translate-x-1/2 place-items-center rounded-full bg-creme text-torra shadow-lg" aria-label="Rolar para os sabores">
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full animate-spin-slow" aria-hidden="true">
          <defs>
            <path id="badge-c" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
          </defs>
          <text fontSize="9" fontWeight="700" letterSpacing="2.35" fill="currentColor">
            <textPath href="#badge-c">ROLE PARA BAIXO · ROLE PARA BAIXO · </textPath>
          </text>
        </svg>
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M12 5v14m-6-6 6 6 6-6" />
        </svg>
      </a>
    </section>
  );
}
