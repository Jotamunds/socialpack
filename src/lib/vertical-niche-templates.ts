import type { PostTemplate } from "./types";
import type { CampaignCategory } from "./campaign-layouts";
import type { PostFormat } from "./post-format";

type VerticalTemplate = PostTemplate & {
  id: number;
  nicheId: string;
  format: Extract<PostFormat, "portrait" | "portrait-3-4">;
  category: CampaignCategory;
};

export const verticalNicheTemplates: VerticalTemplate[] = [
  {
    id: 43, nicheId: "pet-shop", format: "portrait", category: "promotion",
    theme: "Oferta pet da semana", headline: "Seu pet merece esse carinho",
    subheadline: "Consulte os produtos e condições disponíveis nesta semana.",
    cta: "Confira as ofertas",
    caption: "Passe na {nome}, em {cidade}, e confira os produtos selecionados para esta semana. Consulte preços, disponibilidade e condições pelo direct.",
    hashtags: ["#petshop", "#ofertaspet"],
  },
  {
    id: 44, nicheId: "pet-shop", format: "portrait", category: "institutional",
    theme: "Serviços do pet shop", headline: "Cuidado em cada detalhe",
    subheadline: "Conheça as opções de atendimento e organize os cuidados do seu pet.",
    cta: "Conheça os serviços",
    caption: "Quer planejar a rotina de cuidados do seu companheiro? Conheça os serviços disponíveis na {nome} e combine o atendimento em {cidade}.",
    hashtags: ["#petshop", "#cuidadospet"],
  },
  {
    id: 45, nicheId: "oficina-mecanica", format: "portrait", category: "institutional",
    theme: "Serviços automotivos", headline: "Conte o que seu carro precisa",
    subheadline: "Converse com a equipe sobre avaliação, orçamento e próximos passos.",
    cta: "Solicite orçamento",
    caption: "Na {nome}, conte como está seu veículo e consulte os serviços disponíveis. Combine uma avaliação e peça um orçamento antes de autorizar o trabalho.",
    hashtags: ["#oficinamecanica", "#servicosautomotivos"],
  },
  {
    id: 46, nicheId: "oficina-mecanica", format: "portrait", category: "education",
    theme: "Revisão para viajar", headline: "Vai pegar a estrada?",
    subheadline: "Consulte uma revisão antes de viajar e informe o trajeto e a quilometragem.",
    cta: "Agende uma revisão",
    caption: "Planejando uma viagem? Fale com a {nome}, em {cidade}, sobre a avaliação do veículo antes da saída e confirme com a oficina quais itens precisam de atenção.",
    hashtags: ["#revisaoautomotiva", "#viagem"],
  },
  {
    id: 47, nicheId: "pet-shop", format: "portrait-3-4", category: "bundle",
    theme: "Rotina de banho", headline: "Um dia só para ele",
    subheadline: "Consulte horários de banho e opções de cuidado para o porte do seu pet.",
    cta: "Marque um horário",
    caption: "Que tal organizar os cuidados do seu pet com antecedência? Consulte horários e opções na {nome}, em {cidade}, e combine os detalhes com a equipe.",
    hashtags: ["#banhopet", "#petshop"],
  },
  {
    id: 48, nicheId: "pet-shop", format: "portrait-3-4", category: "catalog",
    theme: "Escolha da ração", headline: "O que tem na tigela?",
    subheadline: "Informe a marca e o tamanho da embalagem para consultar a disponibilidade.",
    cta: "Consulte a loja",
    caption: "Precisa repor a ração? Envie o nome da marca ou a foto da embalagem à {nome} e consulte a disponibilidade dos produtos. Em caso de mudança de alimentação, converse com o veterinário.",
    hashtags: ["#racao", "#petshop"],
  },
  {
    id: 49, nicheId: "oficina-mecanica", format: "portrait-3-4", category: "education",
    theme: "Avaliação do veículo", headline: "O carro está dando sinais?",
    subheadline: "Conte quando o sintoma começou para orientar a avaliação da oficina.",
    cta: "Solicite uma avaliação",
    caption: "Percebeu algo diferente ao dirigir? Conte à equipe da {nome} como e quando o sintoma aparece. Consulte um horário de avaliação em {cidade}.",
    hashtags: ["#diagnosticoautomotivo", "#oficina"],
  },
  {
    id: 50, nicheId: "oficina-mecanica", format: "portrait-3-4", category: "institutional",
    theme: "Agenda da oficina", headline: "Sua próxima visita começa aqui",
    subheadline: "Informe o modelo do carro e a quilometragem para combinar o atendimento.",
    cta: "Consulte a agenda",
    caption: "Vai organizar a manutenção do veículo? Informe modelo, ano e quilometragem à {nome} e consulte os horários de atendimento para planejar sua visita.",
    hashtags: ["#manutencaoautomotiva", "#oficinamecanica"],
  },
];
