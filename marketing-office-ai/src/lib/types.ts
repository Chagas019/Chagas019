import type { DepartmentId } from "./departments";

export type AgentStatus = "available" | "working" | "paused";
export type TaskStatus = "pending" | "running" | "done" | "failed";
export type Priority = "low" | "medium" | "high" | "urgent";
export type ProjectStatus = "active" | "paused" | "done";
export type ResponseMode = "ai" | "demo";

export interface Appearance {
  skin: string;
  hair: string;
  hairStyle: number; // 0..5
  shirt: string;
  glasses: boolean;
}

export interface Agent {
  id: string;
  departmentId: DepartmentId;
  desk: number;
  name: string;
  role: string;
  specialty: string;
  description: string;
  instructions: string;
  appearance: Appearance;
  status: AgentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AgentWithStats extends Agent {
  tasksDone: number;
  tasksOpen: number;
  currentTask: string | null;
}

export interface Project {
  id: string;
  name: string;
  client: string;
  objective: string;
  description: string;
  status: ProjectStatus;
  priority: Priority;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectWithStats extends Project {
  tasksTotal: number;
  tasksDone: number;
  tasksOpen: number;
  agentIds: string[];
}

export interface Task {
  id: string;
  projectId: string | null;
  agentId: string | null;
  departmentId: DepartmentId;
  title: string;
  instructions: string;
  priority: Priority;
  dueDate: string | null;
  status: TaskStatus;
  result: string | null;
  error: string | null;
  mode: ResponseMode | null;
  provider: string | null;
  model: string | null;
  routingNote: string | null;
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
}

export interface Message {
  id: string;
  agentId: string;
  role: "user" | "agent";
  content: string;
  mode: ResponseMode | null;
  provider: string | null;
  createdAt: string;
}

export interface Activity {
  id: string;
  type: string;
  message: string;
  agentId: string | null;
  projectId: string | null;
  taskId: string | null;
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  link: string | null;
  read: boolean;
  createdAt: string;
}

export interface Settings {
  agencyName: string;
  provider: "auto" | "anthropic" | "openai" | "gateway" | "free" | "demo";
  tone: string;
  language: string;
}

export interface ProviderInfo {
  id: "anthropic" | "openai" | "gateway" | "free";
  label: string;
  configured: boolean;
  model: string;
  envKey: string;
  /** Motivo de o provedor estar temporariamente indisponível (ex.: conta sem crédito). */
  unavailable?: string | null;
}

export interface AiStatus {
  active: { mode: ResponseMode; provider: string | null; model: string | null };
  providers: ProviderInfo[];
  preference: Settings["provider"];
}

export interface Stats {
  agents: { total: number; available: number; working: number; paused: number };
  tasks: { total: number; pending: number; running: number; done: number; failed: number };
  projects: { total: number; active: number; done: number };
  productivity: number | null; // % de tarefas concluídas sobre finalizadas (done/(done+failed))
  completionRate: number | null; // % concluídas sobre total
  last7Days: { date: string; done: number; created: number }[];
  byDepartment: { departmentId: DepartmentId; done: number; open: number }[];
}

export const PRIORITY_LABEL: Record<Priority, string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
  urgent: "Urgente",
};

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  pending: "Pendente",
  running: "Em execução",
  done: "Concluída",
  failed: "Falhou",
};

export const AGENT_STATUS_LABEL: Record<AgentStatus, string> = {
  available: "Disponível",
  working: "Trabalhando",
  paused: "Em pausa",
};

export const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  active: "Ativo",
  paused: "Pausado",
  done: "Concluído",
};
