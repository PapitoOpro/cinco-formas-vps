# Plano de melhoria: Cinco formas, doze tons

**Objetivo:** ser o melhor treino em português para improvisar sem tirar a mão da região. O app fica aberto e grátis; a receita vem do ebook com treinos guiados que abrem direto nele.

**Regra de corte:** se uma ideia não ajuda o guitarrista a trocar de acorde com a mão parada, ela vai para o fim da fila. Em quantidade de sons, estilos e escalas, os concorrentes já estão na frente.

## Como começar no VS Code

1. Abra esta pasta no VS Code e rode `git init`, `git add .` e `git commit -m "versao 1"`.
2. `npm test` confere a teoria musical. Os dois testes devem passar.
3. `npm run dev` abre o app em `http://localhost:8080`.
4. Faça uma tarefa por commit e rode `npm test` antes de cada um.

Para publicar, siga o `PUBLICAR.md`.

## O que temos hoje

O app inteiro está em `public/index.html`, sem framework e sem back-end.

| Parte | Onde no código | Limite atual |
|---|---|---|
| Cinco formas | `F`, `place()`, `notes()` | Escolhe a forma pela casa fixa e ignora de onde a mão vem |
| Bases | `B`, `Q`, `build()` | 10 fixas, 1 acorde por compasso, 4 tipos de acorde |
| Ritmos | `R`, `step()` | 11 estilos, só 4 tempos, sem viradas nem variação |
| Sons | `HIT`, `keys()`, `bass()` | Sintetizados; acordes sem condução de vozes |
| Braço | `board()`, `paint()` | Só destro e afinação padrão |
| Estado | `S`, `load()`, `save()` | Salvo só no navegador; não dá para enviar um treino por link |

## Ordem das fases

| Fase | Entrega | Tamanho | Depende de |
|---|---|---|---|
| 0 | Código organizado | M | nada |
| 1 | App no ar e testado com gente | P | nada |
| 2 | Acordes digitados pelo usuário | G | 0 |
| 3 | Mão parada de verdade | M | 0 |
| 4 | Treinos guiados por link | M | 0 |
| 5 | Som melhor | M | 0 |
| 6 | Ebook ligado ao app | M | 1 e 4 |

P, M e G são tamanhos relativos, não prazos. **As fases 0 e 1 podem andar juntas.** O resultado da fase 1 decide se 2, 3 ou 4 vem primeiro.

---

## Fase 0: organizar o código

- [ ] Passar o Prettier no `index.html`, em um commit só de formatação.
- [ ] Separar o script em módulos:
  - `public/js/escala.js`: `F`, `place`, `notes`, `spell`, nomes e graus
  - `public/js/bases.js`: `Q`, `B`, `build`
  - `public/js/ritmos.js`: `R`
  - `public/js/audio.js`: sons e volumes
  - `public/js/sequenciador.js`: `play`, `stop`, `step`
  - `public/js/braco.js`: `board`, `paint`
  - `public/js/app.js`: estado, controles e eventos
- [ ] Mover o CSS para `public/estilo.css`.
- [ ] Trocar a leitura do HTML nos testes por `import`.
- [ ] Incluir os arquivos novos na lista `A` do `sw.js` e mudar `cinco-formas-1` para `cinco-formas-2`.

**Pronto quando:** os testes passam, o app se comporta igual e abre sem internet depois da primeira visita.

**Cuidado:** `escala.js` e `bases.js` não podem usar `document` nem `window`. É isso que permite testá-los no Node.

## Fase 1: colocar no ar e testar com 10 guitarristas

- [ ] Publicar em um subdomínio, seguindo o `PUBLICAR.md`.
- [ ] Testar em um Android e em um iPhone reais: som, tela ligada, instalação e uso offline.
- [ ] Ouvir os 11 ritmos com fone e anotar os que soam errados.
- [ ] Chamar 10 pessoas: 6 iniciantes, 2 intermediários e 2 professores.
- [ ] Pedir um treino de 10 minutos sem explicar nada e anotar onde travam.
- [ ] Depois de 7 dias, perguntar: "Você abriu de novo? Para fazer o quê?"

**Como decidir:**

| Resultado | Próximo passo |
|---|---|
| 4 ou mais voltaram sozinhos | Seguir para a fase que eles mais pediram |
| 1 a 3 voltaram | Fazer a fase 4: falta um motivo para voltar |
| Ninguém voltou | Parar de programar e entrevistar os 10 |

Os cortes são uma referência para a decisão, não uma estatística.

## Fase 2: acordes digitados pelo usuário

É a maior distância para os concorrentes.

- [ ] Criar `public/js/cifra.js` com `lerCifra("Am7")`, que devolve a fundamental e o tipo.
- [ ] Aceitar `C`, `Cm`, `C7`, `Cmaj7`, `C7M`, `Cm7`, `Cm7b5`, `Cm7(b5)`, `Cø`, `Cdim`, `C°`, `C6`, `Csus4`, `C/E`, e tanto `#` e `b` quanto `♯` e `♭`.
- [ ] Criar um campo de texto: `Am7 | D7 | Gmaj7 | Gmaj7`, com `|` separando compassos.
- [ ] Permitir dois acordes no compasso: `Dm7 G7 | Cmaj7`. Isso muda o `step()`, que hoje troca de acorde só no passo 0.
- [ ] Escolher a escala pela tabela abaixo e deixar o usuário trocar.
- [ ] Mostrar qual cifra não foi entendida, sem apagar o que a pessoa digitou.
- [ ] Salvar várias bases com nome no navegador.

**Escala inicial de cada acorde.** Nenhuma escala nova é necessária: os modos usam o desenho da maior com outra tônica, como o blues já faz. `r` é a fundamental do acorde; os valores são semitons.

| Acorde | Situação | Tônica da escala | `mode` |
|---|---|---|---|
| maj7, 6 ou maior | padrão | `r` | `M` |
| maj7 | é o 4º grau do tom | `r + 7` | `M` |
| m7 ou menor | padrão (dórico) | `r + 10` | `M` |
| m7 | é o 1º grau de tom menor | `r` | `n` |
| 7 | padrão (mixolídio) | `r + 5` | `M` |
| 7 | resolve em menor uma quarta acima | `r + 5` | `h` |
| m7♭5 | padrão (lócrio) | `r + 1` | `M` |
| dim7 | padrão | `r + 1` | `h` |

**Pronto quando:** há teste para cada cifra da lista e para cada linha da tabela, nos 12 tons, conferindo que todas as notas do acorde estão na escala. `Dm7 G7 | Cmaj7` toca e o braço acompanha.

**Exceção:** `sus4` pode usar a linha do acorde 7. Em `C/E`, só o baixo muda.

## Fase 3: mão parada de verdade

É o nosso diferencial. Hoje a forma é escolhida acorde por acorde, em relação à casa fixa.

- [ ] Fazer `place()` receber a posição anterior e escolher o caminho com menos movimento na sequência inteira.
- [ ] Mostrar quanto a mão andou na volta: "2 casas em 12 compassos".
- [ ] Marcar no braço as notas que mudam para o próximo acorde: as que saem e as que entram.
- [ ] Mostrar a próxima forma, apagada, no último tempo do compasso.
- [ ] Criar o modo "só notas guia", que esconde tudo menos a 3ª e a 7ª.
- [ ] Criar o modo "sem ajuda", que esconde o braço e mostra por 1 compasso a cada volta.
- [ ] Adicionar braço para canhoto.

**Pronto quando:** um teste confirma que nenhuma base anda mais que hoje e que a mão nunca sai de uma casa para cada lado da região.

## Fase 4: treinos guiados por link

É o que liga o ebook ao app.

- [ ] Criar `public/treinos.json`: nome, objetivo, passos, tom, base, ritmo, andamento e duração.
- [ ] Abrir pelo endereço: `/?treino=semana-1-dia-2`.
- [ ] Mostrar uma tela de sessão com passo atual, tempo restante e próximo passo.
- [ ] Subir o andamento sozinho: por exemplo, 5 bpm a cada 2 voltas, até um limite.
- [ ] Marcar treino concluído e mostrar os dias praticados, salvos no navegador.
- [ ] Transformar o plano de quatro semanas em 24 treinos, 6 por semana.
- [ ] Criar "Copiar link deste treino" para professores enviarem a alunos.

**Pronto quando:** um QR code do ebook abre o treino certo no celular, a um toque de começar. O navegador exige esse toque para liberar o som.

**Cuidado:** valide tudo que vier do endereço. Um valor desconhecido abre o app normal, e nada do link entra na página como HTML.

## Fase 5: som melhor

- [ ] Corrigir primeiro os ritmos apontados na fase 1.
- [ ] Fazer condução de vozes em `keys()`: cada nota anda para a mais próxima do acorde seguinte.
- [ ] Criar uma variação por ritmo e uma virada no último compasso da volta.
- [ ] Variar um pouco a força das batidas.
- [ ] Trocar bateria e baixo por amostras gravadas, com licença que permita uso comercial. Guardar a licença no projeto.
- [ ] Adicionar ritmos que os alunos usam: xote, sertanejo, worship e reggae.
- [ ] Adicionar compasso de 3 tempos.

**Pronto quando:** em um teste às cegas, a maioria dos 10 guitarristas prefere o som novo, e a primeira carga fica abaixo de 3 MB.

## Fase 6: ebook ligado ao app

- [ ] Colocar um QR code por capítulo prático do "Desvendando a Guitarra".
- [ ] Criar no app uma chamada discreta para o ebook, no fim de um treino concluído.
- [ ] Vender o ebook em plataforma pronta, para não lidar com pagamento na VPS.
- [ ] Oferecer a professores um conjunto de links de treino.
- [ ] Registrar um domínio próprio antes de imprimir QR codes. Trocar depois quebra os impressos.
- [ ] Medir visitas e treinos concluídos com ferramenta sem cookies, e explicar isso em uma página de privacidade.

**Pronto quando:** uma pessoa de fora compra, lê, abre o treino pelo QR code e termina sem ajuda.

**Conteúdo de terceiros:** não use nome, imagem, apostila nem trechos de aula de outro músico sem autorização por escrito.

---

## Fica para depois

| Ideia | Só fazer quando |
|---|---|
| Login e área paga | Houver compradores pedindo algo que o link não resolve |
| Avaliação do solo pelo microfone | As fases 2 a 4 estiverem prontas e em uso |
| App nas lojas | O uso pelo navegador já for recorrente |
| Versão em inglês | O produto em português vender |

## Pedidos prontos para o assistente de IA

Use um por vez e revise o resultado antes do commit.

**Fase 0**
> Leia PLANO.md e public/index.html. Execute só a Fase 0, sem mudar o comportamento. Use módulos ES nativos, sem framework e sem bundler. escala.js e bases.js não podem acessar o DOM. No fim, rode npm test e liste o que devo conferir à mão.

**Fase 2**
> Leia a Fase 2 do PLANO.md. Escreva primeiro os testes de cifra.js, com todas as cifras da lista e todas as linhas da tabela de escalas nos 12 tons. Depois implemente até passarem. Não altere a interface nesta etapa.

**Fase 3**
> Leia a Fase 3 do PLANO.md. Faça place() considerar a posição anterior e minimizar o movimento na sequência inteira. Escreva um teste que compare o movimento total com o algoritmo atual em todas as bases, tons e casas.

**Fase 4**
> Leia a Fase 4 do PLANO.md. Proponha o formato de treinos.json com dois exemplos e espere minha aprovação antes de programar a tela.

## Lista de conferência antes de publicar

- [ ] `npm test` passou
- [ ] Versão do cache no `sw.js` aumentada, se a lista de arquivos mudou
- [ ] Testado em 380 px de largura e no computador
- [ ] Base tocando por 5 minutos sem perder o tempo
- [ ] Troca de tom, base e ritmo com a música tocando
- [ ] Abre sem internet depois da primeira visita
