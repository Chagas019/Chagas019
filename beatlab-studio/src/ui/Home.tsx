import { useEffect, useRef, useState } from 'react';
import type { Project } from '../core/types';
import { createFromTemplate, projectEnd, TEMPLATES, type TemplateId, uid } from '../core/factory';
import { deleteProject, getLastProject, listProjects, requestPersistence, saveProject } from '../storage/db';
import { exportProjectFile, parseProjectFile } from '../storage/file';
import { openProject } from '../store/studio';
import { Icon } from './Icon';
import { Logo } from './Logo';

function MiniArrangement({ p }: { p: Project }) {
  const end = Math.max(16, projectEnd(p));
  return (
    <div className="flex h-14 flex-col justify-center gap-[3px] rounded-lg bg-bg p-2">
      {p.tracks.slice(0, 5).map((t) => (
        <div key={t.id} className="relative h-1.5">
          {t.clips.map((c) => (
            <div
              key={c.id}
              className="absolute top-0 h-full rounded-full"
              style={{ left: `${(c.start / end) * 100}%`, width: `${(c.length / end) * 100}%`, background: t.color, opacity: 0.85 }}
            />
          ))}
        </div>
      ))}
      {!p.tracks.length && <div className="text-center text-[11px] text-muted">vazio</div>}
    </div>
  );
}

const dateFmt = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export function Home({ error, onDismissError }: { error: string | null; onDismissError: () => void }) {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [msg, setMsg] = useState<string | null>(error);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const lastId = getLastProject();

  const refresh = () => listProjects().then(setProjects).catch((e) => { setProjects([]); setMsg(e.message); });
  useEffect(() => { refresh(); }, []);
  useEffect(() => setMsg(error), [error]);

  const create = async (tpl: TemplateId) => {
    const label = TEMPLATES.find((t) => t.id === tpl)!.label;
    const name = tpl === 'empty' ? 'Nova música' : `${label} ${new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}`;
    const p = createFromTemplate(tpl, name);
    try {
      await saveProject(p);
      requestPersistence();
    } catch (e) {
      setMsg(`Não foi possível salvar no dispositivo: ${(e as Error).message}. O projeto abrirá, mas pode não ser salvo.`);
    }
    openProject(p);
  };

  const onImport = async (f: File) => {
    try {
      const p = parseProjectFile(await f.text());
      await saveProject(p);
      openProject(p);
    } catch (e) {
      setMsg((e as Error).message);
    }
  };

  const duplicate = async (p: Project) => {
    const now = Date.now();
    await saveProject({ ...structuredClone(p), id: uid(), name: `${p.name} (cópia)`, createdAt: now, updatedAt: now });
    refresh();
  };

  const rename = async (p: Project, name: string) => {
    setRenaming(null);
    const n = name.trim();
    if (!n || n === p.name) return;
    await saveProject({ ...p, name: n, updatedAt: Date.now() });
    refresh();
  };

  const last = projects?.find((p) => p.id === lastId);

  return (
    <div className="min-h-full overflow-y-auto safe-x safe-t safe-b">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-neon/[0.06] blur-3xl" />
        <svg className="absolute bottom-0 left-0 w-full opacity-[0.07]" height="160" preserveAspectRatio="none" viewBox="0 0 400 40">
          {Array.from({ length: 100 }, (_, i) => {
            const h = 4 + Math.abs(Math.sin(i * 0.47) * Math.cos(i * 0.13)) * 32;
            return <rect key={i} x={i * 4} y={40 - h} width="2" height={h} fill="#A6FF00" />;
          })}
        </svg>
      </div>

      <div className="relative mx-auto max-w-6xl px-5 py-6 sm:px-8 sm:py-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Logo size={44} sub />
          <div className="flex gap-2">
            <button
              onClick={() => fileRef.current?.click()}
              className="flex h-10 items-center gap-2 rounded-xl border border-line bg-bg2 px-4 text-sm hover:border-white/30"
            >
              <Icon name="upload" size={16} /> Abrir arquivo
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) onImport(f); e.target.value = ''; }}
            />
          </div>
        </header>

        {msg && (
          <div role="alert" className="mt-6 flex items-start justify-between gap-3 rounded-xl border border-orange/40 bg-orange/10 px-4 py-3 text-sm">
            <span>{msg}</span>
            <button aria-label="Fechar aviso" onClick={() => { setMsg(null); onDismissError(); }}><Icon name="close" size={16} /></button>
          </div>
        )}

        <section className="mt-10 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
          <button
            onClick={() => create('empty')}
            className="group relative overflow-hidden rounded-3xl border border-neon/30 bg-gradient-to-br from-[#1b2210] to-bg2 p-7 text-left transition hover:border-neon/70"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-neon text-bg shadow-[0_0_40px_-6px_#A6FF00] transition group-hover:scale-105">
              <Icon name="plus" size={28} />
            </div>
            <h1 className="mt-6 font-display text-3xl font-bold tracking-tight sm:text-4xl">Novo projeto</h1>
            <p className="mt-2 max-w-md text-muted">
              Abra o estúdio com bateria e piano prontos. Monte a batida, crie a melodia, mixe e exporte em WAV.
            </p>
            <div className="mt-6 flex items-end gap-[3px] opacity-80" aria-hidden="true">
              {Array.from({ length: 48 }, (_, i) => (
                <div key={i} className="w-1 rounded-full bg-neon" style={{ height: 6 + Math.abs(Math.sin(i * 0.6)) * 26, opacity: 0.3 + (i % 8 === 0 ? 0.7 : 0.3) }} />
              ))}
            </div>
          </button>

          <div className="flex flex-col gap-4">
            {last ? (
              <button
                onClick={() => openProject(last)}
                className="flex flex-1 flex-col justify-between rounded-3xl border border-line bg-bg2 p-6 text-left transition hover:border-white/30"
              >
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-sky">Continuar de onde parou</div>
                <div>
                  <div className="mt-3 font-display text-2xl font-bold">{last.name}</div>
                  <div className="mt-1 font-mono text-xs text-muted">{last.bpm} BPM · {last.tracks.length} trilhas</div>
                  <div className="mt-3"><MiniArrangement p={last} /></div>
                </div>
              </button>
            ) : (
              <div className="flex flex-1 flex-col justify-center rounded-3xl border border-line bg-bg2 p-6">
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-sky">Como começar</div>
                <ol className="mt-3 space-y-2 text-sm text-white/85">
                  <li><span className="font-mono text-neon">01</span> Crie um projeto ou escolha um modelo</li>
                  <li><span className="font-mono text-neon">02</span> Toque nos passos da Drum Machine</li>
                  <li><span className="font-mono text-neon">03</span> Desenhe notas no Piano Roll ou grave pelo teclado</li>
                  <li><span className="font-mono text-neon">04</span> Ajuste o Mixer e exporte em WAV</li>
                </ol>
              </div>
            )}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-lg font-semibold">Modelos de músicas</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {TEMPLATES.map((t, i) => (
              <button
                key={t.id}
                onClick={() => create(t.id)}
                className="rounded-2xl border border-line bg-bg2 p-4 text-left transition hover:-translate-y-0.5 hover:border-white/30"
              >
                <div className="h-1 w-10 rounded-full" style={{ background: ['#A6FF00', '#FF873D', '#38BDF8', '#F472B6'][i] }} />
                <div className="mt-3 font-display font-semibold">{t.label}</div>
                <div className="mt-1 text-xs text-muted">{t.desc}</div>
              </button>
            ))}
          </div>
        </section>

        <section className="mt-12 pb-10">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-lg font-semibold">Projetos recentes</h2>
            {projects && <span className="font-mono text-xs text-muted">{projects.length} salvos neste dispositivo</span>}
          </div>
          {projects === null ? (
            <div className="mt-4 text-sm text-muted">Carregando projetos…</div>
          ) : projects.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-line p-8 text-center text-sm text-muted">
              Nenhum projeto ainda. Crie o primeiro acima.
            </div>
          ) : (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p) => (
                <li key={p.id} className="group rounded-2xl border border-line bg-bg2 p-4 transition hover:border-white/25">
                  <button className="block w-full text-left" onClick={() => openProject(p)} aria-label={`Abrir ${p.name}`}>
                    <MiniArrangement p={p} />
                  </button>
                  <div className="mt-3 flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      {renaming === p.id ? (
                        <input
                          autoFocus
                          defaultValue={p.name}
                          aria-label="Novo nome do projeto"
                          className="w-full rounded-md bg-bg px-2 py-1 text-sm outline-none ring-1 ring-sky"
                          onBlur={(e) => rename(p, e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') rename(p, (e.target as HTMLInputElement).value);
                            if (e.key === 'Escape') setRenaming(null);
                          }}
                        />
                      ) : (
                        <button className="block max-w-full truncate text-left font-semibold" onClick={() => openProject(p)}>{p.name}</button>
                      )}
                      <div className="mt-0.5 font-mono text-[11px] text-muted">
                        {p.bpm} BPM · {p.tracks.length} trilhas · {dateFmt.format(p.updatedAt)}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-1">
                    {confirmDel === p.id ? (
                      <div className="flex w-full items-center justify-between gap-2 rounded-lg bg-red-500/10 px-2 py-1 text-xs">
                        <span>Excluir de vez?</span>
                        <div className="flex gap-1">
                          <button className="rounded-md px-2 py-1 hover:bg-white/10" onClick={() => setConfirmDel(null)}>Cancelar</button>
                          <button
                            className="rounded-md bg-red-500 px-2 py-1 font-semibold"
                            onClick={async () => { await deleteProject(p.id); setConfirmDel(null); refresh(); }}
                          >Excluir</button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <HomeAction icon="edit" label="Renomear" onClick={() => setRenaming(p.id)} />
                        <HomeAction icon="copy" label="Duplicar" onClick={() => duplicate(p)} />
                        <HomeAction icon="download" label="Exportar projeto" onClick={() => exportProjectFile(p)} />
                        <HomeAction icon="trash" label="Excluir" onClick={() => setConfirmDel(p.id)} />
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-8 text-xs leading-relaxed text-muted">
            Os projetos ficam salvos neste navegador (IndexedDB) e são salvos automaticamente enquanto você produz.
            Use “Exportar projeto” para fazer backup ou levar para outro dispositivo. Limpar os dados do navegador apaga os projetos.
          </p>
        </section>
      </div>
    </div>
  );
}

function HomeAction({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-white/5 hover:text-white"
    >
      <Icon name={icon} size={16} />
    </button>
  );
}
