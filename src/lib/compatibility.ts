import {
  ASSEMBLY_STEPS,
  PART_BY_ID,
  POTENCIA_RECOMENDADA,
  POTENCIA_TOTAL,
  SLOT_BY_ID,
  type BuildState,
  type PartId,
  type SlotId,
  type StepId,
} from '../data/hardware'

export type Severity = 'ok' | 'warning' | 'error'

export type PlacementResult = {
  ok: boolean
  code: string
  message: string
  severity: Severity
}

export type BuildIssueCode =
  | 'front'
  | 'psu'
  | 'atx24'
  | 'eps8'
  | 'cpu'
  | 'cooler'
  | 'paste'
  | 'ram'
  | 'gpu'
  | 'storage'
  | 'psu-power'
  | 'ram-dual'
  | 'aio-fit'
  | 'wrist'
  | 'screwdriver'

export type BuildIssue = {
  code: BuildIssueCode
  severity: 'block' | 'warning'
  message: string
  beep?: 'ok' | 'cpu' | 'ram' | 'gpu'
}

export type BuildEvaluation = {
  issues: BuildIssue[]
  canPower: boolean
  canPost: boolean
  canBoot: boolean
  thermalRisk: boolean
  powerLimited: boolean
  score: number
  maxScore: number
  warnings: BuildIssue[]
  blockers: BuildIssue[]
}

export function checkPlacement(partId: PartId, slotId: SlotId, build: BuildState): PlacementResult {
  const part = PART_BY_ID[partId]
  const slot = SLOT_BY_ID[slotId]

  if (!part || !slot) {
    return { ok: false, code: 'unknown', message: 'Peça ou encaixe não reconhecido.', severity: 'error' }
  }

  if (build.installed[slotId]) {
    return {
      ok: false,
      code: 'occupied',
      message: `${slot.nome} já está ocupado. Remova a peça antes de trocar.`,
      severity: 'error',
    }
  }

  if (partId === 'cpu-amd') {
    return {
      ok: false,
      code: 'cpu-socket',
      message:
        'O Ryzen 5 5600 usa soquete AM4 e a placa é LGA1700 (Intel). Os pinos e o alinhamento são diferentes: forçar danifica o soquete. Use o i5-13600K.',
      severity: 'error',
    }
  }

  if (partId === 'ram-ddr5') {
    return {
      ok: false,
      code: 'ram-generation',
      message:
        'DDR5 tem 288 pinos com outro entalhe e opera em tensão diferente. O slot desta placa é DDR4: a memória não encaixa e não é compatível com o chipset.',
      severity: 'error',
    }
  }

  if (partId === 'ram-ddr4' && slotId === 'ram2' && !build.installed.ram1) {
    return {
      ok: false,
      code: 'ram-order',
      message: 'Instale primeiro o pente no slot A2. O A2 é o primeiro slot de dual channel nesta placa.',
      severity: 'error',
    }
  }

  const ramInSecondSlot = partId === 'ram-ddr4' && slotId === 'ram2'
  if (part.slot !== slotId && !ramInSecondSlot) {
    return {
      ok: false,
      code: 'wrong-slot',
      message: `Esta peça não pertence a ${slot.nome}. Confira o encaixe correto antes de forçar.`,
      severity: 'error',
    }
  }

  if (partId === 'cooler-air' || partId === 'cooler-aio') {
    if (!build.installed.cpu) {
      return {
        ok: false,
        code: 'cooler-no-cpu',
        message: 'Não há CPU no soquete. O cooler precisa de contato direto com a CPU para dissipar calor.',
        severity: 'error',
      }
    }
    if (!build.pasteApplied) {
      return {
        ok: true,
        code: 'cooler-no-paste',
        message:
          'Cooler encaixado sem pasta térmica. Vai ligar, mas a temperatura sobe rápido e o sistema desliga por proteção. O ideal é aplicar pasta antes.',
        severity: 'warning',
      }
    }
    if (partId === 'cooler-aio') {
      return {
        ok: true,
        code: 'aio-fit',
        message:
          'O water cooler é compatível com o soquete, mas este gabinete não tem suporte para radiador de 240 mm. Vai ficar solto.',
        severity: 'warning',
      }
    }
  }

  if (partId === 'psu-500') {
    return {
      ok: true,
      code: 'psu-power',
      message: `A configuração consome cerca de ${POTENCIA_TOTAL} W e a fonte entrega 500 W. Fica no limite: sob carga, a proteção pode desarmar. O recomendado é ${POTENCIA_RECOMENDADA} W.`,
      severity: 'warning',
    }
  }

  if (partId === 'cable-atx' || partId === 'cable-eps' || partId === 'cable-front' || partId === 'cable-sata') {
    if (!build.installed.psu) {
      return {
        ok: false,
        code: 'cable-no-psu',
        message: 'A fonte ainda não está instalada. Conecte a fonte primeiro para ter de onde puxar o cabo.',
        severity: 'error',
      }
    }
  }

  if (partId === 'cable-sata' && !build.installed.sata) {
    return {
      ok: true,
      code: 'sata-empty',
      message: 'Cabo SATA conectado, mas não há SSD SATA na baia. Se você usa M.2, este cabo é desnecessário.',
      severity: 'warning',
    }
  }

  return {
    ok: true,
    code: 'ok',
    message: `${part.nome} encaixado em ${slot.nome}.`,
    severity: 'ok',
  }
}

export function nextRecommendedStep(done: Set<StepId>): StepId | null {
  for (const step of ASSEMBLY_STEPS) {
    if (step.opcional) continue
    if (!done.has(step.id)) return step.id
  }
  return null
}

export function isOutOfOrder(stepId: StepId, done: Set<StepId>): boolean {
  const step = ASSEMBLY_STEPS.find((item) => item.id === stepId)
  if (!step) return false
  return step.requires.some((required) => !done.has(required))
}

export function evaluateBuild(build: BuildState, done: Set<StepId>): BuildEvaluation {
  const issues: BuildIssue[] = []
  const installed = build.installed

  if (!build.wristUsed) {
    issues.push({
      code: 'wrist',
      severity: 'warning',
      message: 'Você não usou a pulseira antiestática. Em um laboratório real, isso é risco de descarga eletrostática.',
    })
  }

  if (!build.screwdriverUsed) {
    issues.push({
      code: 'screwdriver',
      severity: 'warning',
      message: 'A fonte e a placa de vídeo não foram fixadas com a chave Phillips.',
    })
  }

  if (!installed.psu) {
    issues.push({
      code: 'psu',
      severity: 'block',
      message: 'Sem fonte, não há alimentação para a placa-mãe.',
    })
  }

  if (!installed.front) {
    issues.push({
      code: 'front',
      severity: 'block',
      message: 'O POWER SW do painel frontal está desconectado. Apertar o botão Power não fecha o circuito.',
    })
  }

  if (!installed.atx24) {
    issues.push({
      code: 'atx24',
      severity: 'block',
      message: 'O cabo ATX 24 pinos não está conectado. A placa-mãe não recebe alimentação principal.',
    })
  }

  if (!installed.eps8) {
    issues.push({
      code: 'eps8',
      severity: 'block',
      message: 'O cabo EPS 8 pinos da CPU está ausente. O VRM não alimenta o processador.',
    })
  }

  if (!installed.cpu) {
    issues.push({
      code: 'cpu',
      severity: 'block',
      message: 'Não há CPU no soquete. O POST não consegue iniciar.',
      beep: 'cpu',
    })
  }

  if (!installed.ram1) {
    issues.push({
      code: 'ram',
      severity: 'block',
      message: 'Nenhum pente de memória instalado. O POST para na inicialização da memória.',
      beep: 'ram',
    })
  }

  if (!installed.pcie) {
    issues.push({
      code: 'gpu',
      severity: 'block',
      message: 'Sem placa de vídeo, o POST não encontra saída de vídeo.',
      beep: 'gpu',
    })
  }

  if (!installed.m2 && !installed.sata) {
    issues.push({
      code: 'storage',
      severity: 'block',
      message: 'Não há armazenamento com sistema instalado. O POST passa, mas a BIOS mostra "No Bootable Device".',
    })
  }

  if (installed.sata === 'ssd-sata' && !installed.sataCable) {
    issues.push({
      code: 'storage',
      severity: 'block',
      message: 'O SSD SATA está na baia, mas o cabo de dados e alimentação não está conectado.',
    })
  }

  if (!installed.cooler) {
    issues.push({
      code: 'cooler',
      severity: 'block',
      message: 'Não há cooler sobre a CPU. Em poucos segundos a temperatura atinge o limite e o sistema desliga.',
    })
  } else if (!build.pasteApplied) {
    issues.push({
      code: 'paste',
      severity: 'block',
      message: 'O cooler está sem pasta térmica. A transferência de calor fica ruim e a proteção térmica desliga o PC.',
    })
  }

  if (installed.psu === 'psu-500') {
    issues.push({
      code: 'psu-power',
      severity: 'block',
      message: `A fonte de 500 W não tem folga para ${POTENCIA_TOTAL} W de consumo. Sob carga, a proteção desarma e o PC reinicia.`,
    })
  }

  if (installed.ram1 && !installed.ram2) {
    issues.push({
      code: 'ram-dual',
      severity: 'warning',
      message: 'Apenas um pente de RAM: o sistema funciona em single channel, com menos banda de memória.',
    })
  }

  if (installed.cooler === 'cooler-aio') {
    issues.push({
      code: 'aio-fit',
      severity: 'warning',
      message: 'O radiador do water cooler não tem suporte neste gabinete e ficou solto.',
    })
  }

  const blockers = issues.filter((issue) => issue.severity === 'block')
  const warnings = issues.filter((issue) => issue.severity === 'warning')
  const powerBlockers = blockers.filter((issue) =>
    ['psu', 'front', 'atx24', 'eps8'].includes(issue.code),
  )
  const canPower = powerBlockers.length === 0
  const postBlockers = blockers.filter((issue) => ['cpu', 'ram', 'gpu'].includes(issue.code))
  const thermalRisk = blockers.some((issue) => ['cooler', 'paste'].includes(issue.code))
  const powerLimited = blockers.some((issue) => issue.code === 'psu-power')
  const storageBlocked = blockers.some((issue) => issue.code === 'storage')
  const canPost = canPower && postBlockers.length === 0 && !thermalRisk && !powerLimited
  const canBoot = canPost && !storageBlocked

  const maxScore = ASSEMBLY_STEPS.reduce((total, step) => total + step.pontos, 0)
  const donePoints = ASSEMBLY_STEPS.filter((step) => done.has(step.id)).reduce(
    (total, step) => total + step.pontos,
    0,
  )
  const penalty = warnings.length * 10 + blockers.length * 5
  const score = Math.max(0, donePoints - penalty)

  return {
    issues,
    canPower,
    canPost,
    canBoot,
    thermalRisk,
    powerLimited,
    score,
    maxScore,
    warnings,
    blockers,
  }
}
