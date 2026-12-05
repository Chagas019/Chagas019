"use client";
import { useState } from "react";
import { formatPhone } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";

type Field = { name: string; label: string; type?: string; required?: boolean; textarea?: boolean; autoComplete?: string };

/** Formulário que monta a mensagem e abre o WhatsApp da loja. Nada é armazenado no site. */
export function LeadForm({ intro, fields, submitLabel }: { intro: string; fields: Field[]; submitLabel: string }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  return (
    <form
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        const body = fields.filter((f) => values[f.name]).map((f) => `${f.label}: ${values[f.name]}`).join("\n");
        window.open(whatsappLink(`${intro}\n\n${body}`), "_blank", "noopener");
        setSent(true);
      }}
    >
      {fields.map((f) => (
        <div key={f.name} className={f.textarea ? "sm:col-span-2" : ""}>
          <label htmlFor={`lf-${f.name}`} className="label">{f.label}{f.required && " *"}</label>
          {f.textarea ? (
            <textarea id={`lf-${f.name}`} rows={4} required={f.required} className="field" value={values[f.name] ?? ""} onChange={(e) => setValues({ ...values, [f.name]: e.target.value })} />
          ) : (
            <input
              id={`lf-${f.name}`}
              type={f.type ?? "text"}
              required={f.required}
              autoComplete={f.autoComplete}
              className="field"
              value={values[f.name] ?? ""}
              onChange={(e) => setValues({ ...values, [f.name]: f.type === "tel" ? formatPhone(e.target.value) : e.target.value })}
            />
          )}
        </div>
      ))}
      <div className="sm:col-span-2">
        <button className="btn btn-primary">{submitLabel}</button>
        <p className="mt-3 text-sm text-torra/60" role="status">{sent ? "Mensagem pronta! Confirme o envio no WhatsApp." : "Ao enviar, abrimos o WhatsApp da loja com a mensagem pronta."}</p>
      </div>
    </form>
  );
}
