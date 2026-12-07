import "server-only";
import { DEPARTMENT_MAP } from "@/lib/departments";
import type { Agent } from "@/lib/types";

// MODO DEMONSTRAÇÃO — usado quando nenhum provedor de IA está configurado.
// As respostas são MODELOS DE ESTRUTURA preenchidos com o pedido do usuário. Não há IA aqui,
// e o texto deixa isso explícito para o usuário.

export const DEMO_BANNER =
  "> ⚠️ **Modo demonstração** — esta resposta é um *modelo de estrutura* gerado sem inteligência artificial. " +
  "Configure uma chave de API (veja **Configurações**) para receber entregas reais do agente.";

const TEMPLATES: Record<string, (topic: string) => string> = {
  recepcao: (t) => `## Briefing organizado\n\n**Pedido recebido:** ${t}\n\n| Campo | Preencher |\n|---|---|\n| Objetivo principal | _definir_ |\n| Público-alvo | _definir_ |\n| Prazo | _definir_ |\n| Entregáveis | _definir_ |\n| Orçamento | _definir_ |\n\n### Próximos passos\n1. Validar o objetivo com o cliente.\n2. Encaminhar para os departamentos responsáveis.\n3. Agendar revisão da primeira entrega.`,
  estrategia: (t) => `## Estrutura de estratégia\n\n**Tema:** ${t}\n\n### 1. Diagnóstico\n- Situação atual: _a levantar_\n- Forças e fraquezas: _a levantar_\n\n### 2. Objetivo (SMART)\n- _definir meta mensurável e prazo_\n\n### 3. Público e posicionamento\n- Persona principal: _definir_\n- Proposta de valor: _definir_\n\n### 4. Funil\n| Etapa | Ação | Canal |\n|---|---|---|\n| Topo | Conteúdo educativo | _canal_ |\n| Meio | Prova e relacionamento | _canal_ |\n| Fundo | Oferta e conversão | _canal_ |\n\n### 5. Indicadores\n- _escolher KPIs para cada etapa_`,
  social: (t) => `## Estrutura de calendário de conteúdo\n\n**Tema:** ${t}\n\n| Dia | Formato | Pilar | Ideia | CTA |\n|---|---|---|---|---|\n| Seg | Carrossel | Educação | _ideia_ | Salvar |\n| Qua | Reels | Conexão | _ideia_ | Compartilhar |\n| Sex | Post | Venda | _ideia_ | Link na bio |\n\n### Pilares sugeridos\n- Educação · Bastidores · Prova social · Oferta`,
  design: (t) => `## Estrutura de direção de arte\n\n**Peça/tema:** ${t}\n\n- **Conceito:** _definir_\n- **Paleta:** _cor primária_ · _cor de apoio_ · _cor de destaque_\n- **Tipografia:** _título_ / _texto_\n- **Composição:** _hierarquia: título → imagem → CTA_\n- **Formatos:** 1080×1350 (feed) · 1080×1920 (stories)`,
  video: (t) => `## Estrutura de roteiro\n\n**Vídeo:** ${t}\n\n| Tempo | Cena | Fala / texto na tela |\n|---|---|---|\n| 0–3s | Gancho | _frase que prende a atenção_ |\n| 3–15s | Desenvolvimento | _problema e solução_ |\n| 15–25s | Prova | _demonstração ou depoimento_ |\n| 25–30s | CTA | _chamada para ação_ |`,
  trafego: (t) => `## Estrutura de campanha paga\n\n**Campanha:** ${t}\n\n| Nível | Configuração |\n|---|---|\n| Objetivo | _conversão / tráfego / alcance_ |\n| Públicos | _frio · morno · remarketing_ |\n| Orçamento | _definir e dividir por público_ |\n| Criativos | _3 a 5 variações por conjunto_ |\n| KPIs | CPC · CTR · CPA · ROAS |`,
  copy: (t) => `## Estrutura de copy (AIDA)\n\n**Tema:** ${t}\n\n- **Atenção (headline):** _promessa clara e específica_\n- **Interesse:** _o problema do público_\n- **Desejo:** _benefícios e prova_\n- **Ação (CTA):** _o próximo passo_`,
  analytics: (t) => `## Estrutura de relatório\n\n**Análise:** ${t}\n\n| KPI | Valor | Meta | Status |\n|---|---|---|---|\n| _métrica_ | _informe os dados_ | _meta_ | _—_ |\n\n> Envie os números reais (planilha ou texto) para que a análise seja feita sobre dados de verdade.`,
};

export function demoReply(agent: Agent, request: string): string {
  const topic = request.replace(/\s+/g, " ").trim().slice(0, 240) || "(sem descrição)";
  const tpl = TEMPLATES[agent.departmentId] ?? TEMPLATES.recepcao;
  const dept = DEPARTMENT_MAP[agent.departmentId];
  return `${DEMO_BANNER}\n\n**${agent.name} · ${agent.role} (${dept.name})**\n\n${tpl(topic)}`;
}
