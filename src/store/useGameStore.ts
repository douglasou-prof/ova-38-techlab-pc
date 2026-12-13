import { create } from 'zustand'
import {
  BIOS_DEFAULTS,
  evaluateBios,
  type BiosEvaluation,
  type BiosState,
  type BootOption,
  type FanProfile,
} from '../data/bios'
import {
  CASES,
  CASE_BY_ID,
  type ActionOutcome,
  type AnimationKind,
  type BeepCode,
} from '../data/cases'
import {
  MAX_ASSEMBLY_SCORE,
  PART_BY_ID,
  PARTS,
  type BuildState,
  type PartId,
  type SlotId,
  type StepId,
  type ToolId,
} from '../data/hardware'
import { audio } from '../lib/audio'
import { checkPlacement, evaluateBuild, isOutOfOrder, nextRecommendedStep, type BuildIssue, type PlacementResult } from '../lib/compatibility'
import { bestOf, clearRanking as clearStoredRanking, importRanking as importStoredRanking, loadRanking, registerScore, type RankingEntry } from '../lib/ranking'
import { caseScore, displayName } from '../lib/scoring'

export type Phase = 'home' | 'assembly' | 'post' | 'bios' | 'arena' | 'result'
export type Mode = 'aluno' | 'professor'
export type PostState = 'idle' | 'running' | 'ok' | 'failed'
export type FeedbackKind = 'none' | 'success' | 'partial' | 'fail' | 'warning'
export type AssemblyHelpKind = 'hint' | 'solve'

export const ASSEMBLY_HELP_COSTS: Record<AssemblyHelpKind, number> = {
  hint: 20,
  solve: 50,
}

export type AssemblyHelpResult = {
  ok: boolean
  message: string
  slot?: SlotId
  stepId?: StepId
}

export type LogEntry = {
  id: string
  tipo: 'ok' | 'erro' | 'aviso' | 'info'
  titulo: string
  detalhe?: string
  pontos?: number
  at: number
}

export type CaseState = {
  inspecoes: string[]
  dicasUsadas: number
  erros: number
  parciais: number
  tentativas: number
  resolvido: boolean
  pontos: number
  iniciadoEm: number
  animacao: AnimationKind | null
  resultado: ActionOutcome | null
  mensagem: string
  ultimaAcao: string | null
}

export type GameState = {
  phase: Phase
  mode: Mode
  nome: string
  nomeExibicao: string
  turma: string
  startedAt: number | null
  elapsed: number
  score: number
  assemblyScore: number
  biosScore: number
  arenaScore: number
  multiplier: number
  errors: number
  orderWarnings: number
  assemblyHelp: Record<AssemblyHelpKind, number>
  helpPenalty: number
  installed: Partial<Record<SlotId, PartId>>
  usedParts: Record<PartId, number>
  tools: ToolId[]
  pasteApplied: boolean
  wristUsed: boolean
  screwdriverUsed: boolean
  doneSteps: StepId[]
  log: LogEntry[]
  selectedPart: PartId | null
  selectedTool: ToolId | null
  powered: boolean
  postState: PostState
  postMessage: string
  postBeeps: BeepCode
  postIssues: BuildIssue[]
  bios: BiosState
  biosEvaluation: BiosEvaluation | null
  biosSaved: boolean
  caseIndex: number
  cases: Record<string, CaseState>
  ranking: RankingEntry[]
  rankingPosition: number
  rankingPointsToTop10: number
  isRecord: boolean
  previousBest: number
  bestScore: number
  bestTime: number | null
  showRanking: boolean
  showAbout: boolean
  showTeacher: boolean
  finished: boolean
}

export type GameActions = {
  startSession: (params: { nome: string; turma: string; mode: Mode }) => void
  tick: () => void
  selectPart: (partId: PartId | null) => void
  selectTool: (toolId: ToolId | null) => void
  placePart: (partId: PartId, slotId: SlotId) => PlacementResult
  removePart: (slotId: SlotId) => void
  useTool: (toolId: ToolId) => void
  requestAssemblyHelp: (kind: AssemblyHelpKind) => AssemblyHelpResult
  powerOn: () => void
  goBios: () => void
  goAssembly: () => void
  setBios: (patch: Partial<BiosState>) => void
  setBoot: (slot: 'boot1' | 'boot2', value: BootOption) => void
  setFan: (value: FanProfile) => void
  saveBios: () => BiosEvaluation
  goArena: () => void
  inspectCase: (caseId: string, inspectionId: string) => void
  useHint: (caseId: string) => void
  applyCaseAction: (caseId: string, actionId: string) => void
  clearCaseAnimation: (caseId: string) => void
  nextCase: () => void
  finish: () => void
  reset: () => void
  setShowRanking: (open: boolean) => void
  setShowAbout: (open: boolean) => void
  setShowTeacher: (open: boolean) => void
  refreshRanking: () => void
  clearRanking: () => void
  importRanking: (raw: string) => { ok: boolean; message: string }
}

const emptyCase = (): CaseState => ({
  inspecoes: [],
  dicasUsadas: 0,
  erros: 0,
  parciais: 0,
  tentativas: 0,
  resolvido: false,
  pontos: 0,
  iniciadoEm: 0,
  animacao: null,
  resultado: null,
  mensagem: '',
  ultimaAcao: null,
})

function initialCases(): Record<string, CaseState> {
  return CASES.reduce((acc, item) => ({ ...acc, [item.id]: emptyCase() }), {} as Record<string, CaseState>)
}

function initialUsedParts(): Record<PartId, number> {
  return PARTS.reduce((acc, part) => ({ ...acc, [part.id]: part.quantidade }), {} as Record<PartId, number>)
}

const SLOT_TO_STEP: Record<SlotId, StepId> = {
  cpu: 'cpu',
  cooler: 'cooler',
  ram1: 'ram1',
  ram2: 'ram2',
  m2: 'm2',
  pcie: 'pcie',
  psu: 'psu',
  atx24: 'atx24',
  eps8: 'eps8',
  sata: 'sata',
  sataCable: 'sata',
  front: 'front',
}

const ASSEMBLY_SOLUTIONS: Record<
  StepId,
  { part?: PartId; slot?: SlotId; tool?: ToolId; hint: string }
> = {
  wrist: {
    tool: 'wrist',
    hint: 'Clique em Pulseira antiestática, na seção de ferramentas, antes de tocar nos componentes.',
  },
  cpu: {
    part: 'cpu-intel',
    slot: 'cpu',
    hint: 'Selecione o Intel Core i5-13600K (LGA1700) e clique no quadrado CPU, no centro do anel do cooler.',
  },
  paste: {
    tool: 'paste',
    hint: 'Com a CPU instalada, clique em Pasta térmica para aplicar uma camada fina no centro do processador.',
  },
  cooler: {
    part: 'cooler-air',
    slot: 'cooler',
    hint: 'Selecione o Cooler Air 155 mm e clique no anel externo ao redor da CPU.',
  },
  ram1: {
    part: 'ram-ddr4',
    slot: 'ram1',
    hint: 'Selecione a Memória DDR4 8 GB e clique no slot A2, o segundo mais distante da CPU.',
  },
  ram2: {
    part: 'ram-ddr4',
    slot: 'ram2',
    hint: 'Selecione outro pente DDR4 8 GB e clique no slot B2 para ativar o dual channel.',
  },
  m2: {
    part: 'ssd-m2',
    slot: 'm2',
    hint: 'Selecione o SSD NVMe M.2 500 GB e clique no slot M.2.',
  },
  pcie: {
    part: 'gpu-rtx',
    slot: 'pcie',
    hint: 'Selecione a GeForce RTX 3070 e clique no slot PCIe x16.',
  },
  psu: {
    part: 'psu-650',
    slot: 'psu',
    hint: 'Selecione a Fonte 650 W 80 Plus Bronze e clique na baia da fonte.',
  },
  atx24: {
    part: 'cable-atx',
    slot: 'atx24',
    hint: 'Selecione o Cabo ATX 24 pinos e clique no conector ATX da placa-mãe.',
  },
  eps8: {
    part: 'cable-eps',
    slot: 'eps8',
    hint: 'Selecione o Cabo EPS 8 pinos e clique no conector EPS, acima da CPU.',
  },
  sata: {
    part: 'ssd-sata',
    slot: 'sata',
    hint: 'Esta etapa é opcional. Se quiser cumpri-la, selecione o SSD SATA 480 GB e clique na baia SATA; depois conecte o cabo SATA.',
  },
  front: {
    part: 'cable-front',
    slot: 'front',
    hint: 'Selecione o Cabo do painel frontal e clique no header POWER SW.',
  },
}

let logSequence = 0

function logEntry(
  tipo: LogEntry['tipo'],
  titulo: string,
  detalhe?: string,
  pontos?: number,
): LogEntry {
  logSequence += 1
  return { id: `${Date.now()}-${logSequence}`, tipo, titulo, detalhe, pontos, at: Date.now() }
}

function appendLog(log: LogEntry[], entry: LogEntry): LogEntry[] {
  return [entry, ...log].slice(0, 60)
}

function buildOf(state: GameState): BuildState {
  return {
    installed: state.installed,
    tools: state.tools,
    pasteApplied: state.pasteApplied,
    wristUsed: state.wristUsed,
    screwdriverUsed: state.screwdriverUsed,
  }
}

function initialState(): GameState {
  return {
    phase: 'home',
    mode: 'aluno',
    nome: '',
    nomeExibicao: '',
    turma: '',
    startedAt: null,
    elapsed: 0,
    score: 0,
    assemblyScore: 0,
    biosScore: 0,
    arenaScore: 0,
    multiplier: 1,
    errors: 0,
    orderWarnings: 0,
    assemblyHelp: { hint: 0, solve: 0 },
    helpPenalty: 0,
    installed: {},
    usedParts: initialUsedParts(),
    tools: [],
    pasteApplied: false,
    wristUsed: false,
    screwdriverUsed: false,
    doneSteps: [],
    log: [],
    selectedPart: null,
    selectedTool: null,
    powered: false,
    postState: 'idle',
    postMessage: '',
    postBeeps: 'none',
    postIssues: [],
    bios: { ...BIOS_DEFAULTS },
    biosEvaluation: null,
    biosSaved: false,
    caseIndex: 0,
    cases: initialCases(),
    ranking: loadRanking(),
    rankingPosition: 0,
    rankingPointsToTop10: 0,
    isRecord: false,
    previousBest: 0,
    bestScore: 0,
    bestTime: null,
    showRanking: false,
    showAbout: false,
    showTeacher: false,
    finished: false,
  }
}

function nextMultiplier(current: number): number {
  return Math.max(0.5, Math.round((current - 0.1) * 10) / 10)
}

export const useGameStore = create<GameState & GameActions>((set, get) => ({
  ...initialState(),

  startSession: ({ nome, turma, mode }) => {
    const best = mode === 'aluno' ? bestOf(nome) : null
    const ranking = loadRanking()
    set({
      ...initialState(),
      phase: 'assembly',
      mode,
      nome: nome.trim(),
      nomeExibicao: displayName(nome),
      turma: turma.trim(),
      startedAt: Date.now(),
      ranking,
      bestScore: best?.melhorPontuacao ?? 0,
      previousBest: best?.melhorPontuacao ?? 0,
      bestTime: best?.menorTempoSegundos ?? null,
      log: [
        logEntry(
          'info',
          `Sessão iniciada — ${mode === 'professor' ? 'modo professor' : 'modo aluno'}`,
          'Monte o computador na ordem lógica. Cada encaixe correto soma pontos; erros reduzem o multiplicador.',
        ),
      ],
    })
  },

  tick: () => {
    const state = get()
    if (!state.startedAt || state.phase === 'home' || state.phase === 'result') return
    set({ elapsed: Math.floor((Date.now() - state.startedAt) / 1000) })
  },

  selectPart: (partId) => {
    set({ selectedPart: partId, selectedTool: null })
    if (partId) audio.click()
  },

  selectTool: (toolId) => {
    set({ selectedTool: toolId, selectedPart: null })
    if (toolId) audio.click()
  },

  placePart: (partId, slotId) => {
    const state = get()
    const build = buildOf(state)
    const result = checkPlacement(partId, slotId, build)
    const part = PART_BY_ID[partId]

    if (!result.ok) {
      const nextLog = appendLog(
        state.log,
        logEntry('erro', result.message, `${part.nome} não foi instalado em ${slotId}.`, 0),
      )
      set({
        errors: state.errors + 1,
        multiplier: nextMultiplier(state.multiplier),
        log: nextLog,
      })
      audio.error()
      return result
    }

    if ((state.usedParts[partId] ?? 0) <= 0) {
      const message = `Não há mais unidades de ${part.nome} no inventário.`
      set({ log: appendLog(state.log, logEntry('aviso', message)) })
      audio.error()
      return { ok: false, code: 'empty', message, severity: 'error' }
    }

    const nextInstalled = { ...state.installed, [slotId]: partId }
    const nextUsed = { ...state.usedParts, [partId]: (state.usedParts[partId] ?? 1) - 1 }
    const stepId = SLOT_TO_STEP[slotId]
    const doneSet = new Set(state.doneSteps)
    const outOfOrder = stepId ? isOutOfOrder(stepId, doneSet) : false
    const points = Math.round(part.pontos * state.multiplier)
    let nextDone = [...state.doneSteps]

    const sataComplete = nextInstalled.sata === 'ssd-sata' && nextInstalled.sataCable === 'cable-sata'
    const shouldMarkStep = stepId && (stepId !== 'sata' || sataComplete)
    if (shouldMarkStep && !nextDone.includes(stepId)) {
      nextDone = [...nextDone, stepId]
    }

    const tipo: LogEntry['tipo'] = result.severity === 'warning' || outOfOrder ? 'aviso' : 'ok'
    const detail = outOfOrder
      ? `${result.message} Esta etapa veio antes de uma dependência; revise a ordem lógica.`
      : result.message

    set({
      installed: nextInstalled,
      usedParts: nextUsed,
      doneSteps: nextDone,
      assemblyScore: state.assemblyScore + points,
      score: state.score + points,
      orderWarnings: state.orderWarnings + (outOfOrder ? 1 : 0),
      selectedPart: null,
      log: appendLog(state.log, logEntry(tipo, `${part.nome} instalado`, detail, points)),
    })

    if (result.severity === 'warning' || outOfOrder) {
      audio.click()
    } else {
      audio.success()
    }
    return result
  },

  removePart: (slotId) => {
    const state = get()
    const partId = state.installed[slotId]
    if (!partId) return
    const part = PART_BY_ID[partId]
    const nextInstalled = { ...state.installed }
    delete nextInstalled[slotId]
    const stepId = SLOT_TO_STEP[slotId]
    const nextDone = state.doneSteps.filter((id) => id !== stepId)
    set({
      installed: nextInstalled,
      usedParts: { ...state.usedParts, [partId]: (state.usedParts[partId] ?? 0) + 1 },
      doneSteps: nextDone,
      assemblyScore: Math.max(0, state.assemblyScore - Math.round(part.pontos * state.multiplier)),
      score: Math.max(0, state.score - Math.round(part.pontos * state.multiplier)),
      log: appendLog(state.log, logEntry('info', `${part.nome} removido`, 'A peça voltou para o inventário.')),
    })
    audio.click()
  },

  useTool: (toolId) => {
    const state = get()
    if (toolId === 'wrist') {
      if (state.wristUsed) {
        set({ log: appendLog(state.log, logEntry('info', 'A pulseira já está colocada.')) })
        return
      }
      set({
        wristUsed: true,
        tools: [...state.tools, 'wrist'],
        doneSteps: state.doneSteps.includes('wrist') ? state.doneSteps : [...state.doneSteps, 'wrist'],
        assemblyScore: state.assemblyScore + 20,
        score: state.score + 20,
        selectedTool: null,
        log: appendLog(
          state.log,
          logEntry('ok', 'Pulseira antiestática colocada', 'Proteção contra descarga eletrostática ativada.', 20),
        ),
      })
      audio.click()
      return
    }

    if (toolId === 'screwdriver') {
      if (state.screwdriverUsed) {
        set({ log: appendLog(state.log, logEntry('info', 'A chave Phillips já foi usada.')) })
        return
      }
      set({
        screwdriverUsed: true,
        tools: [...state.tools, 'screwdriver'],
        assemblyScore: state.assemblyScore + 10,
        score: state.score + 10,
        selectedTool: null,
        log: appendLog(state.log, logEntry('ok', 'Chave Phillips usada', 'Fixação conferida.', 10)),
      })
      audio.click()
      return
    }

    if (toolId === 'paste') {
      if (!state.installed.cpu) {
        set({
          errors: state.errors + 1,
          multiplier: nextMultiplier(state.multiplier),
          log: appendLog(
            state.log,
            logEntry('erro', 'Não há CPU no soquete', 'A pasta térmica só deve ser aplicada sobre a CPU.'),
          ),
        })
        audio.error()
        return
      }
      if (state.pasteApplied) {
        set({ log: appendLog(state.log, logEntry('info', 'A pasta já foi aplicada.')) })
        return
      }
      const afterCooler = Boolean(state.installed.cooler)
      set({
        pasteApplied: true,
        tools: [...state.tools, 'paste'],
        doneSteps: state.doneSteps.includes('paste') ? state.doneSteps : [...state.doneSteps, 'paste'],
        assemblyScore: state.assemblyScore + 40,
        score: state.score + 40,
        selectedTool: null,
        log: appendLog(
          state.log,
          logEntry(
            afterCooler ? 'aviso' : 'ok',
            'Pasta térmica aplicada',
            afterCooler
              ? 'Aplicar com o cooler no lugar não distribui a pasta. O ideal é remover, aplicar e reencaixar.'
              : 'Camada fina aplicada no centro da CPU.',
            40,
          ),
        ),
      })
      audio.click()
      return
    }

    if (toolId === 'isopropyl') {
      set({
        selectedTool: null,
        log: appendLog(
          state.log,
          logEntry('info', 'Álcool isopropílico reservado', 'Na montagem, ele é usado para limpar contatos e pasta antiga.'),
        ),
      })
      audio.click()
    }
  },

  requestAssemblyHelp: (kind) => {
    const state = get()
    const stepId = nextRecommendedStep(new Set(state.doneSteps))
    if (!stepId) {
      return { ok: false, message: 'A montagem já está completa. Ligue o PC para testar o POST.' }
    }
    const solution = ASSEMBLY_SOLUTIONS[stepId]
    const cost = ASSEMBLY_HELP_COSTS[kind]

    if (kind === 'hint') {
      const penalty = Math.min(cost, state.assemblyScore)
      set({
        assemblyScore: state.assemblyScore - penalty,
        score: Math.max(0, state.score - penalty),
        helpPenalty: state.helpPenalty + penalty,
        assemblyHelp: { ...state.assemblyHelp, hint: state.assemblyHelp.hint + 1 },
        selectedPart: solution.part ?? null,
        selectedTool: solution.tool ?? null,
        log: appendLog(
          state.log,
          logEntry('aviso', 'Dica de montagem usada', `${solution.hint} (−${penalty} pts)`, -penalty),
        ),
      })
      audio.click()
      return {
        ok: true,
        stepId,
        slot: solution.slot,
        message: `${solution.hint} A dica custou ${penalty} ponto(s).`,
      }
    }

    const beforeScore = state.score
    let actionOk = false
    if (solution.tool) {
      get().useTool(solution.tool)
      actionOk = get().doneSteps.includes(stepId)
    } else if (solution.part && solution.slot) {
      actionOk = get().placePart(solution.part, solution.slot).ok
    }

    if (!actionOk) {
      return {
        ok: false,
        message: 'Não foi possível resolver esta etapa automaticamente. Peça a dica e confira a peça e o encaixe.',
      }
    }

    const after = get()
    const awarded = Math.max(0, after.score - beforeScore)
    const penalty = Math.min(cost, after.assemblyScore)
    const totalLoss = awarded + penalty
    set({
      assemblyScore: Math.max(0, after.assemblyScore - totalLoss),
      score: Math.max(0, after.score - totalLoss),
      helpPenalty: state.helpPenalty + penalty,
      assemblyHelp: { ...state.assemblyHelp, solve: state.assemblyHelp.solve + 1 },
      selectedPart: null,
      selectedTool: null,
      log: appendLog(
        after.log,
        logEntry(
          'aviso',
          'Etapa resolvida com ajuda',
          `A etapa ${stepId} foi feita pelo sistema: os ${awarded} pontos dela não contam e a ajuda custou mais ${penalty} pontos.`,
          -totalLoss,
        ),
      ),
    })
    audio.click()
    return {
      ok: true,
      stepId,
      slot: solution.slot,
      message: `Etapa resolvida pelo sistema. Você perdeu os ${awarded} pontos da etapa e mais ${penalty} pontos de ajuda.`,
    }
  },

  powerOn: () => {
    const state = get()
    const build = buildOf(state)
    const done = new Set(state.doneSteps)
    const evaluation = evaluateBuild(build, done)
    const issue = evaluation.blockers[0]
    audio.fanStart()

    if (!evaluation.canPower) {
      set({
        powered: true,
        postState: 'failed',
        postMessage: issue?.message ?? 'O PC não liga.',
        postBeeps: 'none',
        postIssues: evaluation.issues,
        log: appendLog(state.log, logEntry('erro', 'O PC não liga', issue?.message)),
      })
      audio.error()
      window.setTimeout(() => audio.fanStop(), 1200)
      return
    }

    if (evaluation.thermalRisk) {
      set({
        powered: true,
        postState: 'failed',
        postMessage:
          'O PC liga, mas em poucos segundos a temperatura da CPU dispara e a placa-mãe corta a energia. Verifique o cooler e a pasta térmica.',
        postBeeps: 'none',
        postIssues: evaluation.issues,
        log: appendLog(state.log, logEntry('erro', 'Desligamento por temperatura', 'O cooler ou a pasta térmica estão ausentes.')),
      })
      audio.cpuBeep()
      window.setTimeout(() => audio.fanStop(), 1800)
      return
    }

    if (evaluation.powerLimited) {
      set({
        powered: true,
        postState: 'failed',
        postMessage:
          'O PC liga e chega à tela do POST, mas ao entrar em carga a fonte desarma e o sistema reinicia. A fonte de 500 W não tem folga para esta configuração.',
        postBeeps: 'none',
        postIssues: evaluation.issues,
        log: appendLog(state.log, logEntry('erro', 'A fonte desarmou sob carga', 'A potência de 500 W está no limite.')),
      })
      audio.error()
      window.setTimeout(() => audio.fanStop(), 1800)
      return
    }

    if (!evaluation.canPost) {
      const beep = evaluation.blockers.find((item) => item.beep)?.beep ?? 'none'
      if (beep === 'ram') audio.ramBeep()
      else if (beep === 'gpu') audio.gpuBeep()
      else if (beep === 'cpu') audio.cpuBeep()
      else audio.error()
      set({
        powered: true,
        postState: 'failed',
        postMessage: issue?.message ?? 'O POST não completou.',
        postBeeps: beep,
        postIssues: evaluation.issues,
        log: appendLog(state.log, logEntry('erro', 'Falha no POST', issue?.message)),
      })
      window.setTimeout(() => audio.fanStop(), 1500)
      return
    }

    audio.postOk()
    set({
      powered: true,
      postState: 'ok',
      postMessage: evaluation.canBoot
        ? 'POST concluído: CPU, memória, vídeo e armazenamento reconhecidos. Pressione Del para entrar na BIOS.'
        : 'POST concluído, mas nenhum dispositivo de boot foi encontrado. Entre na BIOS para conferir a detecção.',
      postBeeps: 'ok',
      postIssues: evaluation.issues,
      log: appendLog(state.log, logEntry('ok', 'POST concluído', 'Um bipe curto: teste de hardware aprovado.', 0)),
    })
    window.setTimeout(() => audio.fanStop(), 2500)
  },

  goBios: () => {
    audio.fanStop()
    set({ phase: 'bios' })
  },

  goAssembly: () => set({ phase: 'assembly' }),

  setBios: (patch) => {
    const state = get()
    const next = { ...state.bios, ...patch }
    set({ bios: next, biosEvaluation: evaluateBios(next), biosSaved: false })
  },

  setBoot: (slot, value) => {
    const state = get()
    const next = { ...state.bios, [slot]: value }
    set({ bios: next, biosEvaluation: evaluateBios(next), biosSaved: false })
  },

  setFan: (value) => {
    const state = get()
    const next = { ...state.bios, fanProfile: value }
    set({ bios: next, biosEvaluation: evaluateBios(next), biosSaved: false })
  },

  saveBios: () => {
    const state = get()
    const evaluation = evaluateBios(state.bios)
    const build = evaluateBuild(buildOf(state), new Set(state.doneSteps))
    if (!build.canBoot) {
      set({
        biosEvaluation: evaluation,
        log: appendLog(
          state.log,
          logEntry('erro', 'A BIOS não encontrou o sistema', 'O armazenamento não está detectado. Volte à bancada e confira o SSD e os cabos.'),
        ),
      })
      audio.error()
      return evaluation
    }
    if (!evaluation.canBoot) {
      set({
        biosEvaluation: evaluation,
        log: appendLog(state.log, logEntry('erro', 'Ordem de boot inválida', evaluation.bootError ?? 'Escolha o SSD como primeiro dispositivo.')),
      })
      audio.error()
      return evaluation
    }
    const nextScore = state.assemblyScore + evaluation.score
    set({
      biosEvaluation: evaluation,
      biosSaved: true,
      biosScore: evaluation.score,
      score: nextScore + state.arenaScore,
      log: appendLog(
        state.log,
        logEntry(
          'ok',
          'Configuração salva e sistema iniciado',
          evaluation.warnings.length
            ? `Sistema no ar. Ainda há ajustes: ${evaluation.warnings[0]}`
            : 'Ordem de boot, XMP e Secure Boot corretos.',
          evaluation.score,
        ),
      ),
    })
    audio.success()
    return evaluation
  },

  goArena: () => {
    const state = get()
    const cases = { ...state.cases }
    const first = CASES[state.caseIndex]
    if (first && cases[first.id].iniciadoEm === 0) {
      cases[first.id] = { ...cases[first.id], iniciadoEm: Date.now() }
    }
    set({ phase: 'arena', cases })
  },

  inspectCase: (caseId, inspectionId) => {
    const state = get()
    const current = state.cases[caseId]
    if (!current || current.inspecoes.includes(inspectionId)) return
    const item = CASE_BY_ID[caseId]?.inspecoes.find((inspection) => inspection.id === inspectionId)
    set({
      cases: {
        ...state.cases,
        [caseId]: {
          ...current,
          inspecoes: [...current.inspecoes, inspectionId],
          iniciadoEm: current.iniciadoEm || Date.now(),
        },
      },
      log: appendLog(state.log, logEntry('info', `Inspeção: ${item?.label ?? inspectionId}`, item?.result)),
    })
    audio.click()
  },

  useHint: (caseId) => {
    const state = get()
    const current = state.cases[caseId]
    if (!current || current.dicasUsadas >= 3) return
    set({
      cases: {
        ...state.cases,
        [caseId]: { ...current, dicasUsadas: current.dicasUsadas + 1, iniciadoEm: current.iniciadoEm || Date.now() },
      },
    })
    audio.click()
  },

  applyCaseAction: (caseId, actionId) => {
    const state = get()
    const current = state.cases[caseId]
    const item = CASE_BY_ID[caseId]
    const action = item?.acoes.find((candidate) => candidate.id === actionId)
    if (!current || !item || !action || current.resolvido) return

    const next: CaseState = {
      ...current,
      tentativas: current.tentativas + 1,
      animacao: action.animation,
      resultado: action.outcome,
      mensagem: action.message,
      ultimaAcao: actionId,
      iniciadoEm: current.iniciadoEm || Date.now(),
    }

    if (action.outcome === 'success') {
      const points = caseScore({
        hintsUsed: current.dicasUsadas,
        wrongActions: current.erros,
        partialActions: current.parciais,
        solved: true,
        secondsSpent: (Date.now() - (current.iniciadoEm || Date.now())) / 1000,
      })
      next.resolvido = true
      next.pontos = points
      set({
        cases: { ...state.cases, [caseId]: next },
        arenaScore: state.arenaScore + points,
        score: state.score + points,
        log: appendLog(
          state.log,
          logEntry('ok', `Caso ${item.numero} resolvido`, `${item.titulo} — ${points} pontos.`, points),
        ),
      })
      audio.success()
      return
    }

    if (action.outcome === 'partial') {
      next.parciais = current.parciais + 1
      set({
        cases: { ...state.cases, [caseId]: next },
        log: appendLog(state.log, logEntry('aviso', `Caso ${item.numero}: melhora parcial`, action.message)),
      })
      audio.click()
      return
    }

    next.erros = current.erros + 1
    set({
      cases: { ...state.cases, [caseId]: next },
      log: appendLog(state.log, logEntry('erro', `Caso ${item.numero}: a falha persiste`, action.message)),
    })
    audio.error()
  },

  clearCaseAnimation: (caseId) => {
    const state = get()
    const current = state.cases[caseId]
    if (!current) return
    set({ cases: { ...state.cases, [caseId]: { ...current, animacao: null, resultado: null, mensagem: '' } } })
  },

  nextCase: () => {
    const state = get()
    const current = CASES[state.caseIndex]
    if (current && !state.cases[current.id].resolvido) return
    if (state.caseIndex >= CASES.length - 1) {
      get().finish()
      return
    }
    const nextIndex = state.caseIndex + 1
    const next = CASES[nextIndex]
    set({
      caseIndex: nextIndex,
      cases: {
        ...state.cases,
        [next.id]: { ...state.cases[next.id], iniciadoEm: Date.now() },
      },
    })
    audio.click()
  },

  finish: () => {
    const state = get()
    if (state.finished) return
    const total = state.assemblyScore + state.biosScore + state.arenaScore
    const elapsed = state.startedAt ? Math.floor((Date.now() - state.startedAt) / 1000) : state.elapsed
    if (state.mode === 'aluno' && state.nome.trim()) {
      const result = registerScore({
        nome: state.nome,
        turma: state.turma,
        pontuacao: total,
        tempoSegundos: elapsed,
      })
      set({
        phase: 'result',
        finished: true,
        elapsed,
        score: total,
        ranking: result.entries,
        rankingPosition: result.position,
        rankingPointsToTop10: result.pointsToTop10,
        isRecord: result.isRecord,
        previousBest: state.bestScore,
        bestScore: result.entry.melhorPontuacao,
        bestTime: result.entry.menorTempoSegundos,
      })
    } else {
      set({ phase: 'result', finished: true, elapsed, score: total })
    }
    audio.success()
  },

  reset: () => {
    audio.fanStop()
    set({ ...initialState(), ranking: loadRanking() })
  },

  setShowRanking: (open) => set({ showRanking: open }),
  setShowAbout: (open) => set({ showAbout: open }),
  setShowTeacher: (open) => set({ showTeacher: open }),

  refreshRanking: () => set({ ranking: loadRanking() }),

  clearRanking: () => {
    clearStoredRanking()
    set({ ranking: [] })
  },

  importRanking: (raw) => {
    const result = importStoredRanking(raw)
    if (result.ok) set({ ranking: result.entries })
    return { ok: result.ok, message: result.message }
  },
}))

export function totalMaxScore(): number {
  return MAX_ASSEMBLY_SCORE + 200 + CASES.length * 100
}
