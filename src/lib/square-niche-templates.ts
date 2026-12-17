import type { PostTemplate } from "./types";
import type { CampaignCategory } from "./campaign-layouts";

type SquareTemplate = PostTemplate & {
  id: number;
  nicheId: string;
  category: CampaignCategory;
};

// IDs persistidos no histórico. Cada tema abaixo tem uma composição 1080 × 1080.
export const squareNicheTemplates: SquareTemplate[] = [
  {
    id: 36, nicheId: "pet-shop", category: "institutional", theme: "Dia de banho",
    headline: "Hoje é dia de banho",
    subheadline: "Conte como é a pelagem do seu pet e consulte os horários disponíveis.",
    cta: "Marcar um banho",
    caption: "Pelo curto, longo ou cheio de cachinhos? Conte à {nome} como é o seu pet. Nossa equipe ajuda a combinar o banho e encontrar um horário em {cidade}.",
    hashtags: ["#banhopet", "#petshop"],
  },
  {
    id: 37, nicheId: "pet-shop", category: "catalog", theme: "Guia de rações",
    headline: "Qual ração vai na tigela?",
    subheadline: "Envie a marca e o peso da embalagem que costuma comprar.",
    cta: "Consultar a loja",
    caption: "Para consultar uma ração na {nome}, envie o nome da linha ou uma foto da embalagem. A equipe confere os tamanhos disponíveis e o preço para você.",
    hashtags: ["#racao", "#alimentacaopet"],
  },
  {
    id: 38, nicheId: "pet-shop", category: "bundle", theme: "Pacote de cuidados",
    headline: "Banho e tosa no mesmo dia",
    subheadline: "Consulte as opções para o porte do seu pet e combine os detalhes com a equipe.",
    cta: "Consultar pacotes",
    caption: "Vai organizar a rotina de cuidados do seu pet? Fale com a {nome} sobre opções de banho e tosa, serviços incluídos e disponibilidade em {cidade}.",
    hashtags: ["#banhoetosa", "#cuidadospet"],
  },
  {
    id: 39, nicheId: "oficina-mecanica", category: "education", theme: "Dica de diagnóstico",
    headline: "Quando o ruído aparece?",
    subheadline: "Na curva, na partida ou ao frear? Essa informação ajuda a orientar a avaliação.",
    cta: "Conversar com a oficina",
    caption: "Em que momento você percebe o ruído? Conte à equipe da {nome} quando ele começou e em que situação acontece. Esse relato ajuda na avaliação do veículo.",
    hashtags: ["#oficinamecanica", "#diagnostico"],
  },
  {
    id: 40, nicheId: "oficina-mecanica", category: "promotion", theme: "Troca de óleo",
    headline: "Quanto custa a troca de óleo?",
    subheadline: "Informe modelo, ano e motor para consultar o serviço e os itens do orçamento.",
    cta: "Pedir orçamento",
    caption: "Vai orçar a troca de óleo? Envie modelo, ano e motorização à {nome}. Consulte o valor e confirme com a oficina quais itens entram no serviço.",
    hashtags: ["#trocadeoleo", "#manutencao"],
  },
  {
    id: 41, nicheId: "oficina-mecanica", category: "education", theme: "Avaliação da bateria",
    headline: "A partida ficou mais lenta?",
    subheadline: "Conte quando o sintoma começou e solicite uma avaliação do sistema de partida.",
    cta: "Solicitar avaliação",
    caption: "Uma partida diferente merece atenção. Descreva o que aconteceu à {nome} e consulte um horário para avaliar o sistema de partida do seu carro.",
    hashtags: ["#bateriaautomotiva", "#oficina"],
  },
  {
    id: 42, nicheId: "oficina-mecanica", category: "institutional", theme: "Agenda de revisão",
    headline: "Reserve sua próxima revisão",
    subheadline: "Envie a quilometragem e o modelo do carro para combinar a visita.",
    cta: "Consultar a agenda",
    caption: "Qual foi a última revisão do seu veículo? Fale com a {nome}, informe a quilometragem atual e combine um horário de atendimento em {cidade}.",
    hashtags: ["#revisao", "#mecanicaautomotiva"],
  },
];
