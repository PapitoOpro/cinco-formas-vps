# Estudo musical interativo

Aplicação web em português para aprender teoria musical, visualizar escalas e acordes no braço e praticar com áudio. O nome definitivo do projeto ainda está em aberto.

## Estudos disponíveis

- **Escala maior:** cinco formas na mesma região do braço.
- **Pentatônica:** cinco formas maiores ou menores no tom escolhido, além do exercício “vai três, volta um” e da aplicação em II–V–I com dois caminhos de frase, três ritmos, notas-alvo e mapas em quatro regiões.
- **Harmonia:** campo harmônico maior em tríades e tétrades, seleção de tom, progressões, condução de vozes e exercício auditivo de funções.
- **Planos de estudo:** rotinas de 3, 15 e 30 minutos, com escolha salva neste dispositivo.

## Rodar localmente

Requer Node.js 20 ou mais recente.

```powershell
npm.cmd test
npm.cmd run dev
```

Abra `http://localhost:8080`. Para gerar a versão de publicação:

```powershell
node tools/versionar.mjs
```

O resultado fica em `.build/public`. Para publicar na VPS, siga [PUBLICAR.md](./PUBLICAR.md).

## Organização

- `public/index.html` e `public/estilo.css`: interface.
- `public/js/`: módulos de escalas, harmonia, áudio, exercícios e braço.
- `tests/`: testes automatizados com `node --test`.
- `PLANO.md`: funcionalidades concluídas, fase atual e próximos passos.
