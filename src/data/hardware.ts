export type SlotId =
  | 'cpu'
  | 'cooler'
  | 'ram1'
  | 'ram2'
  | 'm2'
  | 'pcie'
  | 'psu'
  | 'atx24'
  | 'eps8'
  | 'sata'
  | 'sataCable'
  | 'front'

export type PartId =
  | 'cpu-intel'
  | 'cpu-amd'
  | 'cooler-air'
  | 'cooler-aio'
  | 'ram-ddr4'
  | 'ram-ddr5'
  | 'ssd-m2'
  | 'ssd-sata'
  | 'gpu-rtx'
  | 'psu-500'
  | 'psu-650'
  | 'cable-atx'
  | 'cable-eps'
  | 'cable-sata'
  | 'cable-front'

export type ToolId = 'wrist' | 'screwdriver' | 'paste' | 'isopropyl'

export type StepId =
  | 'wrist'
  | 'cpu'
  | 'paste'
  | 'cooler'
  | 'ram1'
  | 'ram2'
  | 'm2'
  | 'pcie'
  | 'psu'
  | 'atx24'
  | 'eps8'
  | 'sata'
  | 'front'

export type BuildState = {
  installed: Partial<Record<SlotId, PartId>>
  tools: ToolId[]
  pasteApplied: boolean
  wristUsed: boolean
  screwdriverUsed: boolean
}

export type Part = {
  id: PartId
  nome: string
  categoria: string
  specs: string
  slot: SlotId
  icon: string
  pontos: number
  quantidade: number
  descricao: string
}

export type Tool = {
  id: ToolId
  nome: string
  descricao: string
  icon: string
}

export type Slot = {
  id: SlotId
  nome: string
  descricao: string
  accepts: PartId[]
  required: boolean
}

export type AssemblyStep = {
  id: StepId
  titulo: string
  descricao: string
  pontos: number
  requires: StepId[]
  slot?: SlotId
  opcional?: boolean
}

export const PLACA_MAE = {
  nome: 'ASUS Prime B760M-A DDR4',
  chipset: 'Intel B760',
  socket: 'LGA1700',
  memoria: 'DDR4',
  slotsRam: 2,
  pcie: 'PCIe 4.0 x16',
  m2: 'M.2 NVMe (PCIe 4.0)',
  formato: 'mATX',
}

export const CONSUMO = {
  cpu: 125,
  gpu: 220,
  placa: 60,
  perifericos: 30,
}

export const POTENCIA_RECOMENDADA = 650
export const POTENCIA_TOTAL = CONSUMO.cpu + CONSUMO.gpu + CONSUMO.placa + CONSUMO.perifericos

export const PARTS: Part[] = [
  {
    id: 'cpu-intel',
    nome: 'Intel Core i5-13600K',
    categoria: 'Processador',
    specs: 'LGA1700 · 14 núcleos · 125 W',
    slot: 'cpu',
    icon: 'cpu',
    pontos: 60,
    quantidade: 1,
    descricao: 'Processador compatível com o soquete LGA1700 da placa ASUS Prime B760M-A DDR4.',
  },
  {
    id: 'cpu-amd',
    nome: 'AMD Ryzen 5 5600',
    categoria: 'Processador',
    specs: 'AM4 · 6 núcleos · 65 W',
    slot: 'cpu',
    icon: 'cpu',
    pontos: 0,
    quantidade: 1,
    descricao: 'Processador AM4: não encaixa no soquete LGA1700 e não é compatível com o chipset B760.',
  },
  {
    id: 'cooler-air',
    nome: 'Cooler Air 155 mm',
    categoria: 'Refrigeração',
    specs: 'Torre · 4 heatpipes · 155 mm',
    slot: 'cooler',
    icon: 'fan',
    pontos: 60,
    quantidade: 1,
    descricao: 'Cooler de torre compatível com LGA1700 e com a altura interna do gabinete (até 160 mm).',
  },
  {
    id: 'cooler-aio',
    nome: 'Water Cooler 240 mm',
    categoria: 'Refrigeração',
    specs: 'Radiador 240 mm · 2 ventoinhas',
    slot: 'cooler',
    icon: 'fan',
    pontos: 60,
    quantidade: 1,
    descricao: 'Solução líquida compatível, mas o gabinete do laboratório não possui suporte para radiador de 240 mm.',
  },
  {
    id: 'ram-ddr4',
    nome: 'Memória DDR4 8 GB 3200 MHz',
    categoria: 'Memória',
    specs: 'DDR4 · 8 GB · 3200 MHz · CL16',
    slot: 'ram1',
    icon: 'memory',
    pontos: 50,
    quantidade: 2,
    descricao: 'Pente DDR4 compatível com a placa-mãe. Instale dois pentes para ativar o dual channel.',
  },
  {
    id: 'ram-ddr5',
    nome: 'Memória DDR5 16 GB 5600 MHz',
    categoria: 'Memória',
    specs: 'DDR5 · 16 GB · 5600 MHz',
    slot: 'ram1',
    icon: 'memory',
    pontos: 0,
    quantidade: 1,
    descricao: 'DDR5 tem outro entalhe e outra tensão: não encaixa em slot DDR4 e não é compatível com esta placa.',
  },
  {
    id: 'ssd-m2',
    nome: 'SSD NVMe M.2 500 GB',
    categoria: 'Armazenamento',
    specs: 'M.2 2280 · NVMe · PCIe 4.0',
    slot: 'm2',
    icon: 'drive',
    pontos: 50,
    quantidade: 1,
    descricao: 'SSD NVMe para o slot M.2 da placa-mãe, sem cabos de dados.',
  },
  {
    id: 'ssd-sata',
    nome: 'SSD SATA 480 GB',
    categoria: 'Armazenamento',
    specs: '2,5" · SATA III · 6 Gb/s',
    slot: 'sata',
    icon: 'drive',
    pontos: 40,
    quantidade: 1,
    descricao: 'SSD SATA para a baia do gabinete; exige cabo de dados e alimentação SATA.',
  },
  {
    id: 'gpu-rtx',
    nome: 'GeForce RTX 3070',
    categoria: 'Vídeo',
    specs: 'PCIe 4.0 x16 · 8 GB · 220 W',
    slot: 'pcie',
    icon: 'gpu',
    pontos: 50,
    quantidade: 1,
    descricao: 'Placa de vídeo para o slot PCIe x16; exige alimentação auxiliar e fonte com folga.',
  },
  {
    id: 'psu-500',
    nome: 'Fonte 500 W 80 Plus White',
    categoria: 'Fonte',
    specs: '500 W · 80 Plus White · 1 linha 12 V',
    slot: 'psu',
    icon: 'power',
    pontos: 30,
    quantidade: 1,
    descricao: 'Fonte de 500 W: fica no limite com a RTX 3070 e o i5-13600K sob carga.',
  },
  {
    id: 'psu-650',
    nome: 'Fonte 650 W 80 Plus Bronze',
    categoria: 'Fonte',
    specs: '650 W · 80 Plus Bronze · 2 linhas 12 V',
    slot: 'psu',
    icon: 'power',
    pontos: 40,
    quantidade: 1,
    descricao: 'Fonte de 650 W com folga para a configuração e para picos transitórios da GPU.',
  },
  {
    id: 'cable-atx',
    nome: 'Cabo ATX 24 pinos',
    categoria: 'Cabeamento',
    specs: '24 pinos · placa-mãe',
    slot: 'atx24',
    icon: 'cable',
    pontos: 40,
    quantidade: 1,
    descricao: 'Alimenta a placa-mãe. Sem ele, a placa não inicializa.',
  },
  {
    id: 'cable-eps',
    nome: 'Cabo EPS 8 pinos',
    categoria: 'Cabeamento',
    specs: '8 pinos · CPU',
    slot: 'eps8',
    icon: 'cable',
    pontos: 40,
    quantidade: 1,
    descricao: 'Alimenta o VRM da CPU. Sem ele, a placa liga mas não completa o POST.',
  },
  {
    id: 'cable-sata',
    nome: 'Cabo SATA + alimentação',
    categoria: 'Cabeamento',
    specs: 'SATA III · dados + energia',
    slot: 'sataCable',
    icon: 'cable',
    pontos: 30,
    quantidade: 1,
    descricao: 'Necessário apenas se você instalar o SSD SATA; o SSD M.2 dispensa cabos.',
  },
  {
    id: 'cable-front',
    nome: 'Painel frontal (POWER SW)',
    categoria: 'Cabeamento',
    specs: 'F_PANEL · POWER SW · LED',
    slot: 'front',
    icon: 'cable',
    pontos: 40,
    quantidade: 1,
    descricao: 'Conecta o botão Power do gabinete ao header F_PANEL da placa-mãe.',
  },
]

export const TOOLS: Tool[] = [
  {
    id: 'wrist',
    nome: 'Pulseira antiestática',
    descricao: 'Iguala o potencial elétrico entre você e o equipamento e evita descarga eletrostática.',
    icon: 'wrist',
  },
  {
    id: 'screwdriver',
    nome: 'Chave Phillips',
    descricao: 'Fixa a fonte, a placa de vídeo e os parafusos do gabinete.',
    icon: 'screwdriver',
  },
  {
    id: 'paste',
    nome: 'Pasta térmica',
    descricao: 'Preenche as microimperfeições entre a CPU e o dissipador. Sem ela, a temperatura sobe.',
    icon: 'paste',
  },
  {
    id: 'isopropyl',
    nome: 'Álcool isopropílico',
    descricao: 'Limpa contatos e remove pasta antiga sem deixar resíduos condutivos.',
    icon: 'flask',
  },
]

export const SLOTS: Slot[] = [
  { id: 'cpu', nome: 'Soquete da CPU', descricao: 'LGA1700', accepts: ['cpu-intel', 'cpu-amd'], required: true },
  { id: 'cooler', nome: 'Fixação do cooler', descricao: 'LGA1700', accepts: ['cooler-air', 'cooler-aio'], required: true },
  { id: 'ram1', nome: 'Slot A2 de memória', descricao: 'DDR4', accepts: ['ram-ddr4', 'ram-ddr5'], required: true },
  { id: 'ram2', nome: 'Slot B2 de memória', descricao: 'DDR4', accepts: ['ram-ddr4', 'ram-ddr5'], required: false },
  { id: 'm2', nome: 'Slot M.2', descricao: 'NVMe PCIe 4.0', accepts: ['ssd-m2'], required: false },
  { id: 'pcie', nome: 'Slot PCIe x16', descricao: 'Placa de vídeo', accepts: ['gpu-rtx'], required: true },
  { id: 'psu', nome: 'Baia da fonte', descricao: 'ATX', accepts: ['psu-500', 'psu-650'], required: true },
  { id: 'atx24', nome: 'Conector ATX 24 pinos', descricao: 'Placa-mãe', accepts: ['cable-atx'], required: true },
  { id: 'eps8', nome: 'Conector EPS 8 pinos', descricao: 'CPU', accepts: ['cable-eps'], required: true },
  { id: 'sata', nome: 'Baia SATA', descricao: 'SSD 2,5"', accepts: ['ssd-sata'], required: false },
  { id: 'sataCable', nome: 'Cabo SATA', descricao: 'Dados + alimentação', accepts: ['cable-sata'], required: false },
  { id: 'front', nome: 'Header F_PANEL', descricao: 'POWER SW', accepts: ['cable-front'], required: true },
]

export const ASSEMBLY_STEPS: AssemblyStep[] = [
  {
    id: 'wrist',
    titulo: 'Colocar a pulseira antiestática',
    descricao: 'Antes de tocar nos componentes, iguale o potencial elétrico.',
    pontos: 20,
    requires: [],
  },
  {
    id: 'cpu',
    titulo: 'Encaixar a CPU no soquete',
    descricao: 'Abra a alavanca, alinhe o triângulo e feche sem forçar.',
    pontos: 60,
    requires: [],
    slot: 'cpu',
  },
  {
    id: 'paste',
    titulo: 'Aplicar pasta térmica',
    descricao: 'Uma quantidade do tamanho de um grão de arroz no centro da CPU.',
    pontos: 40,
    requires: ['cpu'],
  },
  {
    id: 'cooler',
    titulo: 'Fixar o cooler',
    descricao: 'Aperte em cruz, aos poucos, para distribuir a pressão.',
    pontos: 60,
    requires: ['cpu', 'paste'],
    slot: 'cooler',
  },
  {
    id: 'ram1',
    titulo: 'Instalar o primeiro pente de RAM',
    descricao: 'Comece pelo slot A2, o segundo mais distante da CPU.',
    pontos: 50,
    requires: ['cpu'],
    slot: 'ram1',
  },
  {
    id: 'ram2',
    titulo: 'Instalar o segundo pente de RAM',
    descricao: 'O par no slot B2 ativa o dual channel.',
    pontos: 50,
    requires: ['ram1'],
    slot: 'ram2',
  },
  {
    id: 'm2',
    titulo: 'Instalar o SSD M.2',
    descricao: 'Insira em 30 graus, abaixe e fixe com o parafuso.',
    pontos: 50,
    requires: [],
    slot: 'm2',
  },
  {
    id: 'pcie',
    titulo: 'Instalar a placa de vídeo',
    descricao: 'Solte a trava do slot, encaixe até o clique e fixe no gabinete.',
    pontos: 50,
    requires: [],
    slot: 'pcie',
  },
  {
    id: 'psu',
    titulo: 'Fixar a fonte',
    descricao: 'Posicione a ventoinha para baixo, se o gabinete tiver filtro.',
    pontos: 40,
    requires: [],
    slot: 'psu',
  },
  {
    id: 'atx24',
    titulo: 'Conectar o cabo ATX 24 pinos',
    descricao: 'Encaixe até a trava ouvir o clique.',
    pontos: 40,
    requires: ['psu'],
    slot: 'atx24',
  },
  {
    id: 'eps8',
    titulo: 'Conectar o cabo EPS 8 pinos',
    descricao: 'Alimenta o regulador de tensão da CPU.',
    pontos: 40,
    requires: ['psu'],
    slot: 'eps8',
  },
  {
    id: 'sata',
    titulo: 'Conectar o SSD SATA',
    descricao: 'Ligue dados e alimentação; se usar M.2, esta etapa é opcional.',
    pontos: 30,
    requires: ['psu'],
    slot: 'sata',
    opcional: true,
  },
  {
    id: 'front',
    titulo: 'Conectar o painel frontal',
    descricao: 'POWER SW, RESET SW, HDD LED e POWER LED no header F_PANEL.',
    pontos: 40,
    requires: ['psu'],
    slot: 'front',
  },
]

export const STEP_BY_ID = Object.fromEntries(ASSEMBLY_STEPS.map((step) => [step.id, step])) as Record<
  StepId,
  AssemblyStep
>

export const PART_BY_ID = Object.fromEntries(PARTS.map((part) => [part.id, part])) as Record<PartId, Part>
export const SLOT_BY_ID = Object.fromEntries(SLOTS.map((slot) => [slot.id, slot])) as Record<SlotId, Slot>
export const TOOL_BY_ID = Object.fromEntries(TOOLS.map((tool) => [tool.id, tool])) as Record<ToolId, Tool>

export const REQUIRED_STEPS: StepId[] = [
  'cpu',
  'paste',
  'cooler',
  'ram1',
  'pcie',
  'psu',
  'atx24',
  'eps8',
  'front',
]

export const TOTAL_ASSEMBLY_POINTS = ASSEMBLY_STEPS.reduce((total, step) => total + step.pontos, 0)
export const TOOL_BONUS_POINTS = 70

// Melhor configuração possível: um CPU, um cooler, dois pentes, M.2 + SATA,
// uma GPU, a fonte de 650 W e todos os cabos. Fontes e coolers alternativos
// não podem ser instalados ao mesmo tempo.
const BEST_BUILD_PARTS: PartId[] = [
  'cpu-intel',
  'cooler-air',
  'ram-ddr4',
  'ram-ddr4',
  'ssd-m2',
  'ssd-sata',
  'cable-sata',
  'gpu-rtx',
  'psu-650',
  'cable-atx',
  'cable-eps',
  'cable-front',
]

export const MAX_ASSEMBLY_SCORE =
  BEST_BUILD_PARTS.reduce((total, partId) => total + PART_BY_ID[partId].pontos, 0) +
  TOOL_BONUS_POINTS
