# Plano de evolução do estudo musical interativo

**Visão:** uma plataforma em português para estudar teoria, visualizar notas no instrumento, ouvir exemplos e praticar de forma interativa. Começamos pela guitarra; o projeto poderá crescer para violão, baixo e outros instrumentos.

O nome final ainda está em aberto. O avanço do projeto não depende de feedback: testes com pessoas podem acontecer em paralelo e ajudam a priorizar melhorias.

## Estado atual

**Fase atual: ampliar a prática de pentatônica e conectar teoria, fraseado e braço.**

### Implementado

- Página inicial com acesso separado aos estudos de escala maior, pentatônica e harmonia.
- Estudo da **escala maior**, organizado no modelo de cinco formas na mesma região do braço.
- Pentatônicas maior e menor nas cinco formas.
- Exercício “vai três, volta um”, com seleção de forma, grau inicial, andamento e áudio.
- Aplicação pentatônica em II–V–I nos 12 tons: dórico sobre ii, dominante alterado sobre V e lídio sobre I.
- Frases originais transponíveis, com notas-alvo alcançadas por semitom; reprodução da progressão inteira ou de um acorde isolado.
- Dois caminhos de frase e três padrões rítmicos para praticar o II–V–I; ambos mantêm a nota-alvo ligada à harmonia.
- Mapas de braço com a nota-alvo destacada por contorno e pela letra “A”.
- Seleção de quatro regiões e escolha automática ou explícita das cinco formas para tentar localizar a nota-alvo antes de abrir o mapa.
- Campo harmônico maior em tríades e tétrades, nos 12 tons, com reprodução de acordes e exemplo de progressão.
- Código separado em módulos JavaScript, CSS externo, service worker e geração de arquivos versionados.
- Testes automatizados de teoria musical, incluindo verificações nos 12 tons.

### Verificação técnica atual

- `npm.cmd test`: 34 testes passam.
- `node tools/versionar.mjs`: gera `.build/public` com os endereços versionados.
- `npm.cmd run dev`: inicia o servidor local em `http://localhost:8080`.

Os testes e verificações no navegador não substituem a validação final em celulares e instrumentos reais.

## O que falta fazer

### 1. Continuar a prática de pentatônica — prioridade atual

- [x] Permitir escolher regiões e conferir a localização da nota-alvo no mapa.
- [x] Permitir escolher explicitamente cada uma das cinco formas para praticar as notas-alvo.
- [x] Explorar variações rítmicas e novos caminhos de fraseado sem perder a ligação com os acordes.
- [x] Reescrever as instruções dos exercícios em passos claros e acionáveis.
- [ ] Validar a compreensão das instruções em testes com iniciantes.

### 2. Aprofundar harmonia e aplicação

- [x] Criar exercícios que levem o campo harmônico para progressões tocáveis.
- [x] Permitir montar progressões próprias (até 16 acordes), com progressões prontas e andamento.
- [x] Evoluir a visualização de vozes e notas-guia entre acordes (lista textual na progressão; falta mostrar no braço).

### 3. Preparar o projeto para outros instrumentos

- [x] Separar afinação, número de cordas e regiões do braço em configurações de instrumento: `instrumentos.js` guarda afinação, rótulos, casas, as cinco formas e os moldes de acorde; o desenho do braço, os diagramas e as formas de acorde se ajustam ao número de cordas (testado com um baixo de 4 cordas).
- [x] Violão cadastrado e escolha de instrumento no menu (a escolha fica guardada e recarrega a página; hoje o violão usa as mesmas formas e moldes da guitarra).
- [ ] Baixo e outros instrumentos: definir as formas de escala e os moldes de acorde de cada um.

### 4. Validar e publicar com segurança

- [ ] Testar áudio, layout, instalação e uso offline em celulares Android e iPhone.
- [x] Conferir navegação por teclado, foco visível, contraste e funcionamento com movimento reduzido (auditoria de código e navegador; falta testar com leitor de tela real).
- [ ] Recolher feedback de pessoas que testarem o site; usar os relatos para priorização, não como condição para continuar desenvolvendo.
- [ ] Repetir `npm.cmd test` e `node tools/versionar.mjs` antes de preparar uma publicação.
- [ ] Conferir o cache do service worker e os arquivos gerados antes do deploy.

## Ideias para depois

- Engavetado: suporte para canhotos (sem necessidade por ora).
- Entrada de cifras e criação de bases personalizadas.
- Treinos compartilháveis por link, com etapas e andamento progressivo.
- Melhorias de timbres, condução de vozes e variações de ritmo.
- Integração com ebook, login, pagamentos ou avaliação por microfone — fora do foco atual; só retomar se fizer sentido para a evolução do produto.

## Estrutura técnica

- `public/index.html`: estrutura e conteúdo das telas.
- `public/estilo.css`: estilos da aplicação.
- `public/js/escala.js`, `bases.js`, `harmonia.js` e demais módulos: teoria, exercícios, áudio, estado e desenhos do braço.
- `tests/`: testes executados com o runner nativo do Node.js.
- `tools/versionar.mjs`: gera a publicação em `.build/public`; não editar os arquivos gerados manualmente.
- `PUBLICAR.md`: instruções de publicação na VPS.

## Critérios para cada etapa

- O exercício tem um objetivo musical claro e instruções compreensíveis.
- A teoria é testada nos 12 tons quando aplicável.
- O comportamento existente continua funcionando.
- A interface funciona em telas pequenas e pode ser usada com teclado.
