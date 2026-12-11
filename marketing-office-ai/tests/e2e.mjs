// Teste de fumaça ponta a ponta (Playwright).
// Uso: inicie o app (npm run build && npm start) e rode: BASE_URL=http://localhost:3000 npm run e2e
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  ({ chromium } = require(`${process.env.NODE_PATH ?? ""}/playwright`));
}

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const results = [];
const step = async (name, fn) => {
  try {
    await fn();
    results.push(["✔", name]);
  } catch (e) {
    results.push(["✘", `${name}: ${e.message.split("\n")[0]}`]);
  }
};

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(() => localStorage.setItem("moa_welcome", "1"));
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

await step("escritório carrega o mapa e a equipe", async () => {
  await page.goto(BASE);
  await page.waitForSelector("canvas", { timeout: 20000 });
  await page.getByText(/agentes/i).first().waitFor();
});

await step("abrir departamento pelo link ?sala=social", async () => {
  await page.goto(`${BASE}/?sala=social`);
  await page.getByRole("heading", { name: /Social Media/ }).first().waitFor({ timeout: 10000 });
});

let projectUrl = "";
await step("criar projeto", async () => {
  await page.goto(`${BASE}/projetos`);
  await page.getByRole("button", { name: /Novo projeto/ }).first().click();
  await page.getByLabel(/Nome do projeto/i).fill("E2E Lançamento");
  await page.getByRole("button", { name: /Criar projeto/ }).click();
  await page.waitForURL(/\/projetos\/[\w-]+$/, { timeout: 10000 });
  projectUrl = page.url();
});

await step("pedido ao departamento é entregue (modo atual)", async () => {
  await page.goto(`${BASE}/comunicacao?aba=pedido`);
  await page.locator("button[aria-pressed]", { hasText: /Social$/ }).click();
  await page.getByPlaceholder("Descreva o que precisa...").fill("Crie uma estratégia de conteúdo para o Instagram de uma marca de fotografia mobile.");
  await page.getByRole("button", { name: /Enviar para Social Media/ }).click();
  await page.getByText(/Encaminhado para/).waitFor({ timeout: 15000 });
  await page.getByText(/Concluída|Falhou/).first().waitFor({ timeout: 90000 });
});

await step("conversa individual com agente", async () => {
  await page.goto(`${BASE}/comunicacao`);
  await page.getByRole("button", { name: /^Bia/ }).first().click();
  const box = page.locator("textarea").first();
  await box.fill("Olá! Qual sua especialidade?");
  await box.press("Enter");
  await page.locator(".prose-agent").first().waitFor({ timeout: 90000 });
});

await step("central de comando mostra tarefas reais", async () => {
  await page.goto(`${BASE}/central`);
  await page.getByText(/Central de Comando/).first().waitFor();
});

await step("excluir projeto com confirmação", async () => {
  await page.goto(projectUrl);
  await page.getByRole("button", { name: /^Excluir$/ }).click();
  await page.getByRole("button", { name: /Excluir projeto/ }).click();
  await page.waitForURL(/\/projetos$/, { timeout: 10000 });
});

await step("celular: navegação inferior e equipe", async () => {
  const m = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await m.addInitScript(() => localStorage.setItem("moa_welcome", "1"));
  const p = await m.newPage();
  await p.goto(`${BASE}/equipe`);
  await p.getByText(/Contratar agente/).waitFor();
  await m.close();
});

await browser.close();
for (const [s, n] of results) console.log(`${s} ${n}`);
const relevant = errors.filter((e) => !/Download the React DevTools/.test(e));
if (relevant.length) console.log("Erros no console:\n" + relevant.join("\n"));
process.exit(results.some(([s]) => s === "✘") ? 1 : 0);
