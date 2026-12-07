"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { TopBar } from "@/components/AppShell";
import { useOffice } from "@/components/Providers";
import { LoadingScreen } from "@/components/ui";
import { AgentPanel } from "@/components/office/AgentPanel";
import { DepartmentPanel } from "@/components/office/DepartmentPanel";
import type { OfficeHandle } from "@/components/office/OfficeCanvas";
import { DEPARTMENTS, isDepartmentId, type DepartmentId } from "@/lib/departments";

const OfficeCanvas = dynamic(() => import("@/components/office/OfficeCanvas"), { ssr: false, loading: () => <LoadingScreen /> });

function OfficeView() {
  const { agents, stats, ai, loaded, error } = useOffice();
  const router = useRouter();
  const params = useSearchParams();
  const officeRef = useRef<OfficeHandle>(null);
  const [agentId, setAgentId] = useState<string | null>(null);
  const [roomId, setRoomId] = useState<DepartmentId | null>(null);
  const [roomsOpen, setRoomsOpen] = useState(false);
  const [welcome, setWelcome] = useState(false);

  useEffect(() => {
    setWelcome(localStorage.getItem("moa_welcome") !== "1");
  }, []);

  const selectAgent = useCallback((id: string) => {
    setAgentId(id);
    setRoomId(null);
    officeRef.current?.focusAgent(id);
  }, []);
  const selectRoom = useCallback((id: DepartmentId) => {
    setRoomId(id);
    setAgentId(null);
    setRoomsOpen(false);
    officeRef.current?.focusRoom(id);
  }, []);
  const close = useCallback(() => {
    setAgentId(null);
    setRoomId(null);
  }, []);

  // ?agente=ID ou ?sala=ID abrem direto (vindo da busca, notificações etc.)
  const qAgent = params.get("agente");
  const qRoom = params.get("sala");
  const pendingFocus = useRef<{ kind: "agent"; id: string } | { kind: "room"; id: DepartmentId } | null>(null);
  const canvasReady = useRef(false);
  const applyFocus = useCallback(() => {
    const f = pendingFocus.current;
    if (!f || !canvasReady.current || !officeRef.current) return;
    pendingFocus.current = null;
    if (f.kind === "agent") officeRef.current.focusAgent(f.id);
    else officeRef.current.focusRoom(f.id);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    if (qAgent && agents.some((a) => a.id === qAgent)) {
      setAgentId(qAgent);
      setRoomId(null);
      pendingFocus.current = { kind: "agent", id: qAgent };
      router.replace("/", { scroll: false });
      applyFocus();
    } else if (qRoom && isDepartmentId(qRoom)) {
      setRoomId(qRoom);
      setAgentId(null);
      pendingFocus.current = { kind: "room", id: qRoom };
      router.replace("/", { scroll: false });
      applyFocus();
    }
  }, [qAgent, qRoom, loaded, agents, router, applyFocus]);

  const agent = agents.find((a) => a.id === agentId) ?? null;
  useEffect(() => {
    if (agentId && loaded && !agent) setAgentId(null); // agente removido
  }, [agentId, agent, loaded]);

  return (
    <div className="fixed inset-0 overflow-hidden bg-ink-900">
      {loaded ? (
        <OfficeCanvas
          ref={officeRef}
          agents={agents}
          selectedAgentId={agentId}
          selectedRoomId={roomId ?? (agent?.status === "paused" ? "lounge" : null)}
          onSelectAgent={selectAgent}
          onSelectRoom={selectRoom}
          onBackgroundClick={close}
          onReady={() => {
            canvasReady.current = true;
            applyFocus();
          }}
        />
      ) : error ? (
        <div className="flex h-full items-center justify-center p-6 text-center">
          <div className="panel max-w-sm p-6">
            <p className="font-pixel text-xl text-white">Não foi possível abrir o escritório</p>
            <p className="mt-2 text-sm text-red-300">{error}</p>
            <button className="btn btn-primary mt-4" onClick={() => location.reload()}>
              Tentar de novo
            </button>
          </div>
        </div>
      ) : (
        <LoadingScreen />
      )}
      {/* vinheta para profundidade */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(3,6,20,0.55)_100%)]" />

      <TopBar floating />

      {/* HUD de status */}
      {stats && (
        <div className="panel absolute left-3 top-[76px] z-20 hidden w-[230px] p-3 md:block">
          <p className="font-pixel text-sm tracking-wide text-sun-400">STATUS DO ESCRITÓRIO</p>
          <div className="mt-2 grid grid-cols-2 gap-1.5 text-center">
            <Hud label="Disponíveis" value={stats.agents.available} color="text-emerald-300" />
            <Hud label="Trabalhando" value={stats.agents.working} color="text-orange-300" />
            <Hud label="Pendentes" value={stats.tasks.pending + stats.tasks.running} color="text-sky-300" />
            <Hud label="Concluídas" value={stats.tasks.done} color="text-sun-400" />
          </div>
          <Link href="/central" className="btn btn-ghost btn-sm mt-2 w-full">
            🛰️ Central de comando
          </Link>
        </div>
      )}

      {/* lista de salas */}
      <div className="absolute left-3 top-[76px] z-20 md:top-[262px]">
        <button className="btn btn-ghost btn-sm panel !rounded-lg md:hidden" onClick={() => setRoomsOpen((o) => !o)} aria-expanded={roomsOpen}>
          🗺️ Salas
        </button>
        <nav className={`panel mt-2 w-[230px] p-2 md:mt-0 md:block ${roomsOpen ? "block animate-pop" : "hidden"}`} aria-label="Departamentos">
          <p className="px-1 pb-1 font-pixel text-sm tracking-wide text-sun-400">DEPARTAMENTOS</p>
          {DEPARTMENTS.map((d) => {
            const team = d.id === "lounge" ? agents.filter((a) => a.status === "paused") : agents.filter((a) => a.departmentId === d.id);
            const working = team.filter((a) => a.status === "working").length;
            return (
              <button
                key={d.id}
                onClick={() => selectRoom(d.id)}
                className={`flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-sm ${roomId === d.id ? "bg-brand-500/25 text-white" : "text-blue-100 hover:bg-brand-500/15"}`}
              >
                <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: d.color }} />
                <span className="flex-1 truncate">
                  {d.number} {d.name}
                </span>
                {working > 0 && <span className="h-2 w-2 animate-pulse rounded-full bg-orange-400" title={`${working} trabalhando`} />}
                <span className="text-xs text-blue-300/60">{team.length}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* controles de zoom */}
      <div className="absolute bottom-[64px] left-3 z-20 flex flex-col gap-1.5 lg:bottom-4">
        <button className="btn btn-ghost panel !h-10 !w-10 !p-0 text-lg" onClick={() => officeRef.current?.zoomIn()} aria-label="Aproximar">
          +
        </button>
        <button className="btn btn-ghost panel !h-10 !w-10 !p-0 text-lg" onClick={() => officeRef.current?.zoomOut()} aria-label="Afastar">
          −
        </button>
        <button className="btn btn-ghost panel !h-10 !w-10 !p-0" onClick={() => { close(); officeRef.current?.reset(); }} aria-label="Ver escritório inteiro">
          ⌂
        </button>
      </div>

      {/* legenda */}
      <div className="panel absolute bottom-4 left-16 z-20 hidden items-center gap-3 px-3 py-1.5 text-xs text-blue-100 lg:flex">
        <Legend color="bg-emerald-400" label="Disponível" />
        <Legend color="bg-orange-400" label="Trabalhando" />
        <Legend color="bg-slate-400" label="Em pausa" />
        <span className="text-blue-300/60">· arraste para mover · role para zoom · clique em salas e agentes</span>
      </div>

      {ai?.active.mode === "demo" && !agent && !roomId && (
        <Link href="/configuracoes" className="panel absolute bottom-4 right-3 z-20 hidden max-w-xs items-center gap-2 border-amber-500/60 px-3 py-2 text-xs text-amber-200 sm:flex">
          <span className="text-lg">⚠️</span>
          <span>
            <strong>Modo demonstração.</strong> Sem chave de IA configurada, os agentes respondem com modelos de estrutura. Toque para configurar.
          </span>
        </Link>
      )}

      {agent && <AgentPanel key={agent.id} agent={agent} onClose={close} onOpenRoom={() => selectRoom(agent.departmentId)} />}
      {!agent && roomId && <DepartmentPanel key={roomId} id={roomId} onClose={close} onSelectAgent={selectAgent} />}

      {welcome && loaded && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4 animate-fade">
          <div className="panel max-w-md animate-pop p-6 text-center">
            <p className="pixel-title text-3xl font-bold text-sun-400">Bem-vindo ao seu escritório!</p>
            <p className="mt-2 text-sm text-blue-100">Sua agência de marketing. Sua equipe. Sua inteligência artificial.</p>
            <ul className="mt-4 space-y-2 text-left text-sm text-blue-100/90">
              <li>🏢 <strong>Clique numa sala</strong> para ver a equipe e pedir trabalho ao departamento.</li>
              <li>🧑‍💻 <strong>Clique num agente</strong> para conversar e enviar instruções.</li>
              <li>📁 Organize tudo em <strong>Projetos</strong> e acompanhe pela <strong>Central</strong>.</li>
              <li>☕ Agentes em pausa vão para o <strong>Lounge</strong>.</li>
            </ul>
            <button
              className="btn btn-primary mt-5 w-full"
              onClick={() => {
                localStorage.setItem("moa_welcome", "1");
                setWelcome(false);
                selectRoom("recepcao");
              }}
            >
              Começar pela Recepção →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Hud({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-md border border-ink-600 bg-ink-950/50 py-1.5">
      <p className={`num text-xl leading-none ${color}`}>{value}</p>
      <p className="mt-0.5 text-[10px] uppercase tracking-wide text-blue-200/70">{label}</p>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-sm ${color}`} />
      {label}
    </span>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <OfficeView />
    </Suspense>
  );
}
