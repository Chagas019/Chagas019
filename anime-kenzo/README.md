# Kenzo Arashi: bíblia e piloto

- `biblia.md`: personagens, universo, poderes, história e prompts visuais.
- `episodio-01.md`: roteiro completo do piloto, com um prompt por cena.
- `prompts/`: um arquivo de texto por prompt, prontos para colar no Higgsfield.
- `index.html`: tudo em uma página, com botões de copiar.

Os textos são editados em `fonte/`. Os outros arquivos são gerados com:

```bash
pip install markdown && python3 montar.py
```

O script repete a mesma descrição de Kenzo em todos os prompts de imagem e falha se um prompt passar dos limites do modelo, se os tempos tiverem buracos ou se uma fala do prompt não estiver no roteiro.
