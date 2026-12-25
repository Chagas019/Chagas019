# Integração com a IQ Option

**Situação em 25/12/2026: não integrada, por falta de API oficial encontrada.**

## O que foi verificado

- As buscas não encontraram API pública, documentação para desenvolvedores nem emissão de chaves pela IQ Option. Guias de terceiros afirmam o mesmo ([exemplo](https://iatraderpro.com/en/does-iq-option-have-official-api-2026/)).
- As bibliotecas da comunidade (`iqoptionapi` e derivadas) usam o WebSocket interno da plataforma e pedem e-mail e senha. Isso é engenharia reversa, com risco de bloqueio da conta. Não são usadas aqui.
- As páginas de termos do site oficial foram abertas, mas o texto do contrato é carregado de um domínio bloqueado no ambiente de desenvolvimento e **não pôde ser lido**. Não está confirmado se os termos proíbem robôs. Consulte os termos em vigor e o suporte oficial antes de qualquer automação.

## Situação regulatória no Brasil

A CVM publicou em 2020 um [alerta de atuação irregular da IQ Option](https://www.gov.br/cvm/pt-br/assuntos/noticias/2020/alerta-de-atuacao-irregular-no-mercado-forex-f4860d85450b493c9cd6c8fa7ae22005/), com ordem de suspensão da oferta a residentes no Brasil, e o caso ainda aparece em [decisão de 2026](https://conteudo.cvm.gov.br/decisoes/2026/20260324_R1/20260324_D2718.html). Confira a situação atual no site da CVM.

## Se surgir uma API oficial

1. Guarde a documentação e a autorização escrita da corretora.
2. Implemente `BrokerAdapter` (`backend/app/brokers/base.py`) usando somente os endpoints documentados. Credenciais ficam em variável de ambiente e devem ser chaves revogáveis, nunca a senha.
3. Escreva testes contra a conta de demonstração oficial: ordem recusada, resposta perdida, duplicidade e reconciliação de saldo.
4. Implemente a execução real no motor. Hoje ela **não existe**: o motor só usa `SimulatedBroker`, e o banco recusa qualquer operação com `mode` diferente de `simulacao`.
5. Mantenha as três travas de `real_mode_gates`: integração autorizada, backtest aprovado e confirmação manual.
