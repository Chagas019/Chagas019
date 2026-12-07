import "server-only";
import { DEPARTMENT_MAP, WORK_DEPARTMENTS } from "@/lib/departments";
import type { Agent, Project, Settings, Task } from "@/lib/types";
import { PRIORITY_LABEL } from "@/lib/types";

export function agentSystemPrompt(agent: Agent, settings: Settings): string {
  const dept = DEPARTMENT_MAP[agent.departmentId];
  return [
    `Você é ${agent.name}, ${agent.role} do departamento ${dept.name} da agência "${settings.agencyName}".`,
    `Especialidade: ${agent.specialty}.`,
    agent.description ? `Sobre você: ${agent.description}` : "",
    `Como você trabalha: ${agent.instructions}`,
    "",
    `Responda sempre em ${settings.language}, com tom ${settings.tone}.`,
    "Entregue resultados prontos para usar, estruturados em Markdown (títulos, listas e tabelas quando ajudarem).",
    "Seja específico ao contexto do pedido. Não invente dados, números de mercado ou resultados como se fossem fatos: quando precisar estimar, deixe claro que é estimativa ou hipótese a validar.",
    "Se faltar uma informação essencial, faça suposições razoáveis, declare-as no início e siga com a entrega.",
    "Não diga que é uma IA genérica; você é um especialista da equipe.",
  ]
    .filter(Boolean)
    .join("\n");
}

export function taskUserPrompt(task: Task, project: Project | null): string {
  const parts = [`# Tarefa: ${task.title}`, "", task.instructions, "", `Prioridade: ${PRIORITY_LABEL[task.priority]}`];
  if (task.dueDate) parts.push(`Prazo: ${task.dueDate}`);
  if (project) {
    parts.push(
      "",
      "## Contexto do projeto",
      `- Projeto: ${project.name}`,
      project.client ? `- Cliente: ${project.client}` : "",
      project.objective ? `- Objetivo: ${project.objective}` : "",
      project.description ? `- Descrição: ${project.description}` : "",
    );
  }
  parts.push("", "Produza a entrega completa desta tarefa.");
  return parts.filter((p) => p !== "").join("\n");
}

export function triageSystemPrompt(): string {
  const list = WORK_DEPARTMENTS.map((d) => `- ${d.id}: ${d.name} — ${d.description}`).join("\n");
  return [
    "Você é o coordenador de triagem de uma agência de marketing. Escolha o departamento mais adequado para a solicitação.",
    "Departamentos disponíveis:",
    list,
    'Responda APENAS com um JSON no formato {"department":"<id>","reason":"<motivo curto em português>"}.',
  ].join("\n");
}
