import type { LucideIcon } from "lucide-react"
import {
  Home,
  Building2,
  Hammer,
  Sofa,
  MapPin,
  Ruler,
  BedDouble,
  Bath,
  Car,
  Layers,
  Sparkles,
  Users,
  Wallet,
  CalendarClock,
  Leaf,
  Lightbulb,
} from "lucide-react"

export type QuestionType =
  | "cards"
  | "counter"
  | "multi"
  | "select"
  | "text"
  | "textarea"
  | "radio"

export interface Option {
  value: string
  label: string
  description?: string
  icon?: LucideIcon
}

export interface Question {
  id: string
  type: QuestionType
  title: string
  subtitle?: string
  icon: LucideIcon
  options?: Option[]
  placeholder?: string
  min?: number
  max?: number
  optional?: boolean
}

export const questions: Question[] = [
  {
    id: "projectType",
    type: "cards",
    title: "Que tipo de projeto você imagina?",
    subtitle: "Escolha o ponto de partida do seu briefing.",
    icon: Home,
    options: [
      { value: "residencial", label: "Residencial", description: "Casa ou apartamento novo", icon: Home },
      { value: "comercial", label: "Comercial", description: "Loja, escritório ou espaço corporativo", icon: Building2 },
      { value: "reforma", label: "Reforma", description: "Renovar um espaço existente", icon: Hammer },
      { value: "interiores", label: "Interiores", description: "Design e decoração de ambientes", icon: Sofa },
    ],
  },
  {
    id: "projectName",
    type: "text",
    title: "Como podemos chamar este projeto?",
    subtitle: "Um nome ou apelido ajuda a nos organizarmos.",
    icon: Sparkles,
    placeholder: "Ex.: Casa Jardim das Acácias",
  },
  {
    id: "location",
    type: "text",
    title: "Onde fica o terreno ou imóvel?",
    subtitle: "Cidade e bairro já são suficientes por agora.",
    icon: MapPin,
    placeholder: "Ex.: Pinheiros, São Paulo - SP",
  },
  {
    id: "area",
    type: "select",
    title: "Qual a área aproximada?",
    subtitle: "Uma estimativa em metros quadrados está ótima.",
    icon: Ruler,
    options: [
      { value: "ate-80", label: "Até 80 m²" },
      { value: "80-150", label: "80 a 150 m²" },
      { value: "150-300", label: "150 a 300 m²" },
      { value: "300-500", label: "300 a 500 m²" },
      { value: "500+", label: "Acima de 500 m²" },
      { value: "nao-sei", label: "Ainda não sei" },
    ],
  },
  {
    id: "bedrooms",
    type: "counter",
    title: "Quantos quartos?",
    subtitle: "Inclua suítes e dormitórios comuns.",
    icon: BedDouble,
    min: 0,
    max: 12,
  },
  {
    id: "bathrooms",
    type: "counter",
    title: "Quantos banheiros?",
    subtitle: "Considere lavabos e banheiros completos.",
    icon: Bath,
    min: 0,
    max: 12,
  },
  {
    id: "parking",
    type: "counter",
    title: "Quantas vagas de garagem?",
    subtitle: "Vagas cobertas e descobertas.",
    icon: Car,
    min: 0,
    max: 10,
  },
  {
    id: "floors",
    type: "select",
    title: "Quantos pavimentos?",
    subtitle: "O número de andares desejado.",
    icon: Layers,
    options: [
      { value: "1", label: "Térreo (1 pavimento)" },
      { value: "2", label: "2 pavimentos" },
      { value: "3", label: "3 pavimentos" },
      { value: "4+", label: "4 ou mais" },
      { value: "indefinido", label: "A definir com o arquiteto" },
    ],
  },
  {
    id: "residents",
    type: "counter",
    title: "Quantas pessoas vão usar o espaço?",
    subtitle: "Moradores ou usuários no dia a dia.",
    icon: Users,
    min: 1,
    max: 20,
  },
  {
    id: "style",
    type: "cards",
    title: "Qual estilo mais combina com você?",
    subtitle: "Escolha a linguagem que mais te representa.",
    icon: Sparkles,
    options: [
      { value: "contemporaneo", label: "Contemporâneo", description: "Linhas limpas e atemporais" },
      { value: "minimalista", label: "Minimalista", description: "Menos é mais, foco no essencial" },
      { value: "industrial", label: "Industrial", description: "Concreto, metal e autenticidade" },
      { value: "classico", label: "Clássico", description: "Elegância e elementos tradicionais" },
      { value: "rustico", label: "Rústico", description: "Madeira, pedra e aconchego" },
      { value: "organico", label: "Orgânico", description: "Curvas e integração com a natureza" },
    ],
  },
  {
    id: "spaces",
    type: "multi",
    title: "Quais ambientes não podem faltar?",
    subtitle: "Selecione quantos quiser.",
    icon: Sparkles,
    options: [
      { value: "gourmet", label: "Área gourmet" },
      { value: "office", label: "Home office" },
      { value: "piscina", label: "Piscina" },
      { value: "jardim", label: "Jardim / paisagismo" },
      { value: "closet", label: "Closet" },
      { value: "lavanderia", label: "Lavanderia ampla" },
      { value: "varanda", label: "Varanda / terraço" },
      { value: "academia", label: "Academia" },
      { value: "adega", label: "Adega" },
      { value: "pet", label: "Espaço pet" },
    ],
  },
  {
    id: "budget",
    type: "select",
    title: "Qual o orçamento estimado?",
    subtitle: "Isso nos ajuda a calibrar as melhores soluções.",
    icon: Wallet,
    options: [
      { value: "ate-150k", label: "Até R$ 150 mil" },
      { value: "150-400k", label: "R$ 150 mil a R$ 400 mil" },
      { value: "400-800k", label: "R$ 400 mil a R$ 800 mil" },
      { value: "800k-1.5m", label: "R$ 800 mil a R$ 1,5 milhão" },
      { value: "1.5m+", label: "Acima de R$ 1,5 milhão" },
      { value: "flexivel", label: "Flexível / a definir" },
    ],
  },
  {
    id: "timeline",
    type: "select",
    title: "Para quando você precisa?",
    subtitle: "O prazo desejado para iniciar ou concluir.",
    icon: CalendarClock,
    options: [
      { value: "urgente", label: "O quanto antes" },
      { value: "3-6m", label: "Nos próximos 3 a 6 meses" },
      { value: "6-12m", label: "Entre 6 e 12 meses" },
      { value: "1ano+", label: "Daqui a mais de 1 ano" },
      { value: "planejando", label: "Só planejando por enquanto" },
    ],
  },
  {
    id: "sustainability",
    type: "radio",
    title: "Sustentabilidade é uma prioridade?",
    subtitle: "Eficiência energética, materiais e soluções ecológicas.",
    icon: Leaf,
    options: [
      { value: "essencial", label: "Essencial", description: "Quero o projeto mais sustentável possível" },
      { value: "importante", label: "Importante", description: "Gostaria de incluir onde fizer sentido" },
      { value: "neutro", label: "Indiferente", description: "Não é um fator decisivo" },
    ],
  },
  {
    id: "inspiration",
    type: "textarea",
    title: "Conte-nos sobre suas inspirações",
    subtitle: "Referências, sonhos, restrições — tudo ajuda. (Opcional)",
    icon: Lightbulb,
    placeholder:
      "Ex.: Adoro casas com muita luz natural, pé-direito alto e integração com o jardim. Tenho referências no Pinterest...",
    optional: true,
  },
]
