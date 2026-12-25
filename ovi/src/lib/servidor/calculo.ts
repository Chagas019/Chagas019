import { all, create, type ConfigOptions } from 'mathjs'

const math = create(all, { number: 'number' } as ConfigOptions)
const avaliar = math.evaluate.bind(math)
const proibida = () => { throw new Error('função não permitida') }
// Lista da própria documentação do mathjs, mais as que criam matrizes enormes.
math.import(
  Object.fromEntries(
    ['import', 'createUnit', 'reviver', 'evaluate', 'parse', 'simplify', 'derivative', 'resolve',
      'zeros', 'ones', 'identity', 'range', 'resize'].map((n) => [n, proibida]),
  ),
  { override: true },
)

export function calcular(expressao: string): string {
  if (expressao.length > 300) throw new Error('expressão longa demais')
  const r = avaliar(expressao.replace(/[×x](?=\s*\d)/g, '*').replace(/÷/g, '/'), {})
  if (typeof r === 'function' || r === undefined) throw new Error('isso não é um cálculo')
  return math.format(r, { precision: 14 })
}
