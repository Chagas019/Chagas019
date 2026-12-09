// Escola de fotografia — índice dos módulos.
//
// Cada aula segue o mesmo roteiro pedagógico (até 21 seções):
//   título + goal (objetivo) · intro (introdução) · technical (explicação técnica)
//   concepts [[termo, definição]] · applications [exemplos] · fotos reais (data/lesson-images.js)
//   diagram (chave em js/diagrams.js) · compare (legenda da comparação visual)
//   phone [[onde, o que fazer]] · pro [técnicas profissionais]
//   mistakes [[erro, como corrigir]] · exercise {title, deliver, steps[]} · challenge
//   quiz [q(...)] (mínimo 5) · summary [resumo técnico] · resources [[nome, link]]
//   evolution [antes e agora] (opcional) · próxima aula (gerada a partir da ordem do módulo)
//   level: Iniciante · Intermediário · Avançado · Profissional
//   critérios de conclusão: gerados a partir do quiz (PASS_RATIO) e do exercício.
//
// Para adicionar uma aula: acrescente um objeto no arquivo do módulo com um id novo.
// Nunca renomeie ids existentes: eles são a chave do progresso dos alunos.
import fundamentos from './m1-fundamentos.js';
import mobile from './m2-mobile.js';
import composicao from './m3-composicao.js';
import iluminacao from './m4-iluminacao.js';
import edicao from './m5-edicao.js';
import avancada from './m6-profissional.js';
import liturgica from './m7-liturgica.js';
import escolaIphone from './m8-iphone.js';
import escolaAndroid from './m9-android.js';
import retratos from './m10-retratos.js';
import eventos from './m11-eventos.js';
import comercial from './m12-comercial.js';
import noturna from './m13-noturna.js';
import paisagem from './m14-paisagem.js';
import equipamentos from './m15-equipamentos.js';
import mercado from './m16-mercado.js';

export const PASS_RATIO = 0.8; // acertar 4 de 5 (80%) para concluir a aula

// Embaralha as alternativas de forma determinística (mesma ordem para todos os alunos),
// para que a resposta certa não fique sempre na mesma posição.
function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function shuffleQuestion(qq) {
  const order = qq.options.map((_, i) => i);
  let seed = hash(qq.q);
  for (let i = order.length - 1; i > 0; i--) { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; const j = seed % (i + 1); [order[i], order[j]] = [order[j], order[i]]; }
  return { ...qq, options: order.map((i) => qq.options[i]), answer: order.indexOf(qq.answer) };
}

export const MODULES = [fundamentos, mobile, composicao, iluminacao, edicao, avancada, liturgica, escolaIphone, escolaAndroid, retratos, eventos, comercial, noturna, paisagem, equipamentos, mercado].map((m) => ({
  ...m,
  lessons: m.lessons.map((l) => ({
    ...l,
    quiz: l.quiz.map(shuffleQuestion),
    // Compatibilidade com telas que usam o formato antigo.
    body: l.intro,
    points: l.summary,
    exercise: l.exercise,
  })),
}));

export const lessonCount = () => MODULES.reduce((n, m) => n + m.lessons.length, 0);
export const allLessons = () => MODULES.flatMap((m) => m.lessons.map((l) => ({ m, l })));
export function findLesson(moduleId, lessonId) {
  const m = MODULES.find((x) => x.id === moduleId);
  const l = m?.lessons.find((x) => x.id === lessonId);
  return m && l ? { m, l } : null;
}
