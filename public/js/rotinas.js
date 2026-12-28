export const ROTINA_PADRAO = "tres-minutos";

export const ROTINAS_ESTUDO = [
  {
    id: "tres-minutos",
    titulo: "Três minutos por dia",
    duracao: 3,
    resumo: "Para manter o contato com o instrumento mesmo nos dias corridos.",
    passos: [
      {
        minutos: 1,
        titulo: "Escolha um alvo",
        descricao: "Separe uma nota do acorde que está ouvindo, como a terça.",
      },
      {
        minutos: 1,
        titulo: "Encontre no braço",
        descricao: "Localize essa nota na pentatônica, sem correr a escala inteira.",
      },
      {
        minutos: 1,
        titulo: "Faça uma frase",
        descricao: "Termine nela e perceba se a frase ganhou uma direção.",
      },
    ],
    passosTeclado: [
      {
        minutos: 1,
        titulo: "Escolha uma nota-alvo",
        descricao: "Separe uma nota do acorde que está ouvindo, como a terça.",
      },
      {
        minutos: 1,
        titulo: "Encontre a tecla",
        descricao: "Localize essa nota na pentatônica do mapa, sem correr a escala inteira.",
      },
      {
        minutos: 1,
        titulo: "Faça uma frase",
        descricao: "Termine na tecla-alvo e perceba se a frase ganhou direção.",
      },
    ],
    aula: "#estudo-pentatonica",
    nomeAula: "Abrir pentatônica",
  },
  {
    id: "quinze-minutos",
    titulo: "Estudo focado",
    duracao: 15,
    resumo: "Uma sessão curta para separar compreensão, repetição e escuta.",
    passos: [
      {
        minutos: 5,
        titulo: "Entenda uma ideia",
        descricao: "Escolha uma forma da escala maior e identifique suas tônicas.",
      },
      {
        minutos: 7,
        titulo: "Pratique com um foco",
        descricao: "Toque devagar; mantenha a mão na região e cuide da clareza.",
      },
      {
        minutos: 3,
        titulo: "Escute o resultado",
        descricao: "Grave uma frase e anote algo que funcionou ou uma dúvida.",
      },
    ],
    passosTeclado: [
      {
        minutos: 5,
        titulo: "Entenda uma ideia",
        descricao: "Escolha um grau da escala maior e observe sua posição entre as teclas.",
      },
      {
        minutos: 7,
        titulo: "Pratique com um foco",
        descricao: "Toque devagar em um registro e cuide da clareza das notas.",
      },
      {
        minutos: 3,
        titulo: "Escute o resultado",
        descricao: "Grave uma frase e anote algo que funcionou ou uma dúvida.",
      },
    ],
    aula: "#estudo-maior",
    nomeAula: "Abrir escala maior",
  },
  {
    id: "trinta-minutos",
    titulo: "Sessão completa",
    duracao: 30,
    resumo: "Para aprofundar uma ideia e levá-la até a música.",
    passos: [
      {
        minutos: 5,
        titulo: "Ouça e cante",
        descricao: "Escolha um trecho curto e tente cantar antes de tocar.",
      },
      {
        minutos: 10,
        titulo: "Estude a harmonia",
        descricao: "Explore os acordes e reconheça as notas que definem cada um.",
      },
      {
        minutos: 10,
        titulo: "Aplique numa progressão",
        descricao: "Improvise sobre os acordes e procure notas-alvo para suas frases.",
      },
      {
        minutos: 5,
        titulo: "Revise sem se julgar",
        descricao: "Grave um trecho e escolha uma descoberta para levar ao próximo estudo.",
      },
    ],
    passosTeclado: [
      {
        minutos: 5,
        titulo: "Ouça e cante",
        descricao: "Escolha um trecho curto e tente cantar antes de tocar.",
      },
      {
        minutos: 10,
        titulo: "Estude a harmonia",
        descricao: "Explore os acordes e reconheça suas notas no mapa de teclas.",
      },
      {
        minutos: 10,
        titulo: "Aplique numa progressão",
        descricao: "Improvise sobre os acordes e procure notas-alvo para suas frases.",
      },
      {
        minutos: 5,
        titulo: "Revise sem se julgar",
        descricao: "Grave um trecho e escolha uma descoberta para levar ao próximo estudo.",
      },
    ],
    aula: "#estudo-harmonia",
    nomeAula: "Abrir harmonia",
  },
];

export function rotinaValida(id) {
  return (
    typeof id === "string" && ROTINAS_ESTUDO.some((rotina) => rotina.id === id)
  );
}
