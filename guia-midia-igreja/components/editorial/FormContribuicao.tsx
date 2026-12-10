"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { FORMATOS_CONTRIB, validarContribuicao, type Contribuicao } from "@/lib/contribuicao";
import { ufs } from "@/data/regioes";
import { usePersistedState } from "@/lib/storage";
import { cx } from "@/lib/format";

const inicial: Contribuicao = { nome: "", email: "", comunidade: "", cidade: "", uf: "", formato: "", titulo: "", relato: "", autorizacao: false, site: "" };
type Resultado = { tipo: "ok" } | { tipo: "local" } | { tipo: "erro"; msg: string } | null;

export function FormContribuicao() {
  const [v, setV] = usePersistedState<Contribuicao>("guia:contribuicao:rascunho", inicial);
  const [erros, setErros] = useState<Partial<Record<keyof Contribuicao, string>>>({});
  const [enviando, setEnviando] = useState(false);
  const [res, setRes] = useState<Resultado>(null);
  const [copiado, setCopiado] = useState(false);

  const set = <K extends keyof Contribuicao>(k: K, val: Contribuicao[K]) => {
    setV({ ...v, [k]: val });
    if (erros[k]) setErros({ ...erros, [k]: undefined });
  };

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validarContribuicao(v);
    setErros(errs);
    if (Object.keys(errs).length) {
      const primeiro = Object.keys(errs)[0];
      document.getElementById(`f-${primeiro}`)?.focus();
      return;
    }
    setEnviando(true);
    setRes(null);
    try {
      const r = await fetch("/api/contribuicoes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) {
        setRes({ tipo: "ok" });
        setV(inicial);
      } else if (j.motivo === "nao-configurado") {
        setRes({ tipo: "local" });
      } else if (j.motivo === "validacao") {
        setErros(j.erros ?? {});
        setRes({ tipo: "erro", msg: "Alguns campos precisam de ajuste." });
      } else {
        setRes({ tipo: "erro", msg: "Não foi possível enviar agora. Seu texto continua salvo neste navegador; tente novamente mais tarde." });
      }
    } catch {
      setRes({ tipo: "erro", msg: "Sem conexão. Seu texto continua salvo neste navegador; tente novamente quando estiver on-line." });
    } finally {
      setEnviando(false);
    }
  };

  const textoCompleto = `${v.titulo}\n${v.formato} — ${v.comunidade}, ${v.cidade}/${v.uf}\nEnviado por: ${v.nome} <${v.email}>\n\n${v.relato}`;
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(textoCompleto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      /* sem permissão */
    }
  };

  const aria = (k: keyof Contribuicao) => ({ id: `f-${k}`, "aria-invalid": erros[k] ? true : undefined, "aria-describedby": erros[k] ? `f-${k}-erro` : undefined });

  if (res?.tipo === "ok")
    return (
      <div className="rounded-[var(--radius-card)] bg-petrol p-8 text-cream" role="status">
        <p className="display text-4xl">Recebemos o seu relato.</p>
        <p className="mt-3 max-w-lg">Ele passa agora por leitura editorial. Se for publicado, entraremos em contato pelo e-mail informado antes de qualquer publicação. Obrigado por partilhar!</p>
        <button onClick={() => setRes(null)} className="tag mt-6 border-cream hover:bg-cream hover:text-ink">
          Enviar outro relato
        </button>
      </div>
    );

  return (
    <form onSubmit={enviar} noValidate className="on-paper rounded-[var(--radius-card)] bg-paper p-6 text-paper-ink md:p-10" aria-describedby="form-nota">
      <div className="grid gap-5 md:grid-cols-2">
        <F erros={erros} k="nome" label="Seu nome *">
          <input {...aria("nome")} value={v.nome} onChange={(e) => set("nome", e.target.value)} className="field" autoComplete="name" />
        </F>
        <F erros={erros} k="email" label="E-mail para contato *">
          <input {...aria("email")} type="email" value={v.email} onChange={(e) => set("email", e.target.value)} className="field" autoComplete="email" />
        </F>
        <F erros={erros} k="comunidade" label="Paróquia, comunidade ou diocese *" className="md:col-span-2">
          <input {...aria("comunidade")} value={v.comunidade} onChange={(e) => set("comunidade", e.target.value)} className="field" />
        </F>
        <F erros={erros} k="cidade" label="Cidade *">
          <input {...aria("cidade")} value={v.cidade} onChange={(e) => set("cidade", e.target.value)} className="field" autoComplete="address-level2" />
        </F>
        <F erros={erros} k="uf" label="Estado *">
          <select {...aria("uf")} value={v.uf} onChange={(e) => set("uf", e.target.value)} className="field">
            <option value="">Selecione</option>
            {ufs.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </F>
        <fieldset className="md:col-span-2">
          <legend className="mb-2 text-sm font-medium">Formato *</legend>
          <div className="flex flex-wrap gap-2" id="f-formato" tabIndex={-1}>
            {FORMATOS_CONTRIB.map((f) => (
              <label key={f} className={cx("tag cursor-pointer has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-petrol", v.formato === f ? "border-paper-ink bg-paper-ink text-paper" : "border-paper-ink/40")}>
                <input type="radio" name="formato" value={f} checked={v.formato === f} onChange={() => set("formato", f)} className="sr-only" />
                {f}
              </label>
            ))}
          </div>
          {erros.formato && (
            <p role="alert" className="mt-1 text-sm text-wine">
              {erros.formato}
            </p>
          )}
        </fieldset>
        <F erros={erros} k="titulo" label="Título do relato *" className="md:col-span-2">
          <input {...aria("titulo")} value={v.titulo} onChange={(e) => set("titulo", e.target.value)} className="field" maxLength={120} placeholder="Ex.: Como montamos a PASCOM com três celulares" />
        </F>
        <F erros={erros} k="relato" label="Conte a história *" className="md:col-span-2">
          <textarea {...aria("relato")} rows={7} value={v.relato} onChange={(e) => set("relato", e.target.value)} className="field" maxLength={4000} placeholder="O que vocês fizeram, como começaram, quem participa, o que aprenderam, o que diriam a outra equipe…" />
          <p className="mt-1 text-right text-xs text-paper-muted">{v.relato.length}/4000</p>
        </F>
        <div className="hidden" aria-hidden>
          <label>
            Não preencha
            <input tabIndex={-1} autoComplete="off" value={v.site} onChange={(e) => set("site", e.target.value)} />
          </label>
        </div>
        <div className="md:col-span-2">
          <label className="flex cursor-pointer items-start gap-3 text-sm">
            <input id="f-autorizacao" type="checkbox" checked={v.autorizacao} onChange={(e) => set("autorizacao", e.target.checked)} className="mt-0.5 size-4 accent-[#176c5c]" aria-invalid={erros.autorizacao ? true : undefined} />
            <span>Autorizo a equipe do Guia a ler este relato e a entrar em contato comigo. Entendo que nada será publicado sem nova confirmação, e que fotos só serão publicadas com autorização das pessoas retratadas. *</span>
          </label>
          {erros.autorizacao && (
            <p role="alert" className="mt-1 text-sm text-wine">
              {erros.autorizacao}
            </p>
          )}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={enviando} className="rounded-full bg-ink px-6 py-3 font-medium text-cream hover:bg-petrol disabled:opacity-50">
          {enviando ? "Enviando…" : "Enviar relato"}
        </button>
        <p id="form-nota" className="text-sm text-paper-muted">
          O rascunho fica salvo neste navegador enquanto você escreve.
        </p>
      </div>

      {res?.tipo === "local" && (
        <div className="mt-6 rounded-xl border-[1.5px] border-ember bg-ember/10 p-5" role="status">
          <p className="font-semibold">O envio on-line ainda não está ativo.</p>
          <p className="mt-1 text-sm">O recebimento de relatos será ligado na próxima etapa da plataforma. Seu texto está salvo neste navegador e não será perdido. Se quiser, copie-o para guardar ou enviar à coordenação da PASCOM da sua diocese.</p>
          <button type="button" onClick={copiar} className="tag mt-4 border-paper-ink hover:bg-paper-ink hover:text-paper">
            {copiado ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />} {copiado ? "Copiado" : "Copiar relato"}
          </button>
        </div>
      )}
      {res?.tipo === "erro" && (
        <p className="mt-6 rounded-xl border-[1.5px] border-wine p-4 text-sm text-wine" role="alert">
          {res.msg}
        </p>
      )}
    </form>
  );
}

function F({ k, label, children, className, erros }: { k: keyof Contribuicao; label: string; children: React.ReactNode; className?: string; erros: Partial<Record<keyof Contribuicao, string>> }) {
  return (
    <div className={className}>
      <label htmlFor={`f-${k}`} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {erros[k] && (
        <p id={`f-${k}-erro`} role="alert" className="mt-1 text-sm text-wine">
          {erros[k]}
        </p>
      )}
    </div>
  );
}
