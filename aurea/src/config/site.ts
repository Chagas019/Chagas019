/** Dados da imobiliária. É o único arquivo a editar para trocar contatos. */
export const site = {
  nome: 'ÁUREA Imobiliária',
  slogan: 'O seu próximo capítulo começa aqui.',
  descricao:
    'Apartamentos, casas, coberturas e terrenos de alto padrão, para comprar ou alugar, com curadoria e atendimento reservado.',

  /** Só números, com DDI e DDD. Ex.: '5511999999999'. Vazio = o WhatsApp abre para escolher o contato. */
  whatsapp: '',
  telefone: '',
  email: '',
  endereco: '',
  creci: '',
  horario: 'Segunda a sexta, das 9h às 19h. Sábado, das 9h às 13h.',

  /** Preencha o `url` para o link aparecer no site. */
  redes: [
    { nome: 'Instagram', url: '' },
    { nome: 'LinkedIn', url: '' },
    { nome: 'YouTube', url: '' },
  ],
};

export const PENDENTE = 'A configurar';

export function linkWhatsApp(mensagem: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(mensagem)}`;
}
