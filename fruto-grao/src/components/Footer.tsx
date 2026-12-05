import Link from "next/link";
import { mapsUrl, site } from "@/data/site";
import { whatsappLink } from "@/lib/whatsapp";
import { Logo } from "./Logo";

export function Footer() {
  const cols = [
    {
      title: "Página",
      links: [
        ["/", "Início"],
        ["/loja?categoria=cafes", "Cafés"],
        ["/loja?categoria=especiais", "Especiais"],
        ["/loja?categoria=kits", "Kits"],
        ["/loja?categoria=itens", "Itens"],
        ["/loja?categoria=maquinas", "Máquinas"],
      ],
    },
    {
      title: "Links",
      links: [
        ["/historia", "Sobre"],
        ["/loja-fisica", "Loja física"],
        ["/quiz", "Qual café combina com você?"],
        ["/guia-de-preparo", "Guia de preparo"],
        ["/faq", "Perguntas frequentes"],
        ["/contato", "Contato"],
      ],
    },
  ] as const;
  return (
    <footer className="bg-torra text-creme">
      <div className="mx-auto max-w-[1240px] px-5 pb-8 pt-20 md:px-8">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
          <div>
            <Logo light size={64} />
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-creme/65">
              Muito mais que café. Torrefação e loja de café na {site.address.road}, km {site.address.km}, {site.origin.city}-{site.origin.state}, Zona da Mata
              mineira. Há mais de 7 anos torrando café pra quem não fica parado.
            </p>
            <p className="mt-5 text-xs uppercase tracking-[0.2em] text-brasa">{site.rules.payment}</p>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <h3 className="text-lg font-bold">{c.title}</h3>
              <ul className="mt-5 space-y-3 text-sm">
                {c.links.map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="text-creme/65 transition-colors hover:text-brasa">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h3 className="text-lg font-bold">Contatos</h3>
            <ul className="mt-5 space-y-3 text-sm text-creme/65">
              <li>
                <a href={whatsappLink("Olá, Fruto Grão! Vim pelo site.")} target="_blank" rel="noopener noreferrer" className="hover:text-brasa">
                  WhatsApp {site.phoneLabel}
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`} className="hover:text-brasa">{site.email}</a>
              </li>
              <li>
                <a href={`https://instagram.com/${site.instagram}`} target="_blank" rel="noopener noreferrer" className="hover:text-brasa">@{site.instagram}</a>
              </li>
              <li>
                <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-brasa">
                  <address className="not-italic">
                    {site.address.street}
                    <br />
                    {site.address.city}-{site.address.state} · {site.address.zip}
                  </address>
                </a>
              </li>
              <li className="text-creme/45">{site.hours.label}</li>
            </ul>
          </div>
        </div>
        <div className="mt-16 border-t border-creme/15 pt-6 text-center text-xs text-creme/50">
          © {new Date().getFullYear()} {site.name} · CNPJ {site.cnpj} · Todos os direitos reservados
        </div>
      </div>
    </footer>
  );
}
