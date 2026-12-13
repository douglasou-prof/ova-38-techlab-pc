import { displayName, normalizeName } from './scoring'

export type RankingEntry = {
  id: string
  nome: string
  nomeExibicao: string
  turma: string
  melhorPontuacao: number
  menorTempoSegundos: number
  tentativas: number
  atualizadoEm: string
}

export type RegisterResult = {
  entries: RankingEntry[]
  entry: RankingEntry
  position: number
  isRecord: boolean
  pointsToTop10: number
}

export const RANKING_KEY = 'techlab-pc-38-ranking-v1'

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

function sortEntries(entries: RankingEntry[]): RankingEntry[] {
  return [...entries].sort((a, b) => {
    if (b.melhorPontuacao !== a.melhorPontuacao) return b.melhorPontuacao - a.melhorPontuacao
    if (a.menorTempoSegundos !== b.menorTempoSegundos) return a.menorTempoSegundos - b.menorTempoSegundos
    return a.atualizadoEm.localeCompare(b.atualizadoEm)
  })
}

function isValidEntry(value: unknown): value is RankingEntry {
  if (!value || typeof value !== 'object') return false
  const entry = value as Record<string, unknown>
  return (
    typeof entry.id === 'string' &&
    typeof entry.nome === 'string' &&
    typeof entry.nomeExibicao === 'string' &&
    typeof entry.turma === 'string' &&
    typeof entry.melhorPontuacao === 'number' &&
    typeof entry.menorTempoSegundos === 'number' &&
    typeof entry.tentativas === 'number' &&
    typeof entry.atualizadoEm === 'string'
  )
}

export function loadRanking(): RankingEntry[] {
  if (!canUseStorage()) return []
  try {
    const raw = window.localStorage.getItem(RANKING_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return sortEntries(parsed.filter(isValidEntry))
  } catch {
    return []
  }
}

export function saveRanking(entries: RankingEntry[]): void {
  if (!canUseStorage()) return
  try {
    window.localStorage.setItem(RANKING_KEY, JSON.stringify(sortEntries(entries)))
  } catch {
    // Storage cheio ou bloqueado: o jogo continua sem persistir.
  }
}

export function top10(entries: RankingEntry[]): RankingEntry[] {
  return sortEntries(entries).slice(0, 10)
}

export function positionOf(entries: RankingEntry[], id: string): number {
  const index = sortEntries(entries).findIndex((entry) => entry.id === id)
  return index < 0 ? 0 : index + 1
}

export function registerScore(params: {
  nome: string
  turma?: string
  pontuacao: number
  tempoSegundos: number
  now?: Date
}): RegisterResult {
  const entries = loadRanking()
  const id = normalizeName(params.nome)
  const now = (params.now ?? new Date()).toISOString()
  const existing = entries.find((entry) => entry.id === id)
  const previousBest = existing?.melhorPontuacao ?? -1
  const isRecord = params.pontuacao > previousBest

  let entry: RankingEntry
  if (!existing) {
    entry = {
      id,
      nome: params.nome.trim(),
      nomeExibicao: displayName(params.nome),
      turma: (params.turma ?? '').trim(),
      melhorPontuacao: params.pontuacao,
      menorTempoSegundos: params.tempoSegundos,
      tentativas: 1,
      atualizadoEm: now,
    }
  } else {
    const betterScore = params.pontuacao > existing.melhorPontuacao
    const sameScoreFaster =
      params.pontuacao === existing.melhorPontuacao && params.tempoSegundos < existing.menorTempoSegundos
    entry = {
      ...existing,
      nome: params.nome.trim() || existing.nome,
      nomeExibicao: displayName(params.nome) || existing.nomeExibicao,
      turma: (params.turma ?? existing.turma).trim(),
      melhorPontuacao: betterScore ? params.pontuacao : existing.melhorPontuacao,
      menorTempoSegundos: betterScore || sameScoreFaster ? params.tempoSegundos : existing.menorTempoSegundos,
      tentativas: existing.tentativas + 1,
      atualizadoEm: betterScore || sameScoreFaster ? now : existing.atualizadoEm,
    }
  }

  const next = sortEntries(existing ? entries.map((item) => (item.id === id ? entry : item)) : [...entries, entry])
  saveRanking(next)

  const position = positionOf(next, id)
  const tenth = next[9]
  const pointsToTop10 =
    position > 10 && tenth ? Math.max(1, tenth.melhorPontuacao - entry.melhorPontuacao + 1) : 0

  return { entries: next, entry, position, isRecord, pointsToTop10 }
}

export function bestOf(name: string): RankingEntry | null {
  const id = normalizeName(name)
  return loadRanking().find((entry) => entry.id === id) ?? null
}

export function clearRanking(): void {
  if (!canUseStorage()) return
  window.localStorage.removeItem(RANKING_KEY)
}

export function exportRanking(): string {
  return JSON.stringify(loadRanking(), null, 2)
}

export function importRanking(raw: string): { ok: boolean; message: string; entries: RankingEntry[] } {
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return { ok: false, message: 'O arquivo precisa conter uma lista de participantes.', entries: loadRanking() }
    }
    const valid = parsed.filter(isValidEntry)
    if (valid.length === 0) {
      return { ok: false, message: 'Nenhum participante válido foi encontrado no arquivo.', entries: loadRanking() }
    }
    const merged = sortEntries(valid)
    saveRanking(merged)
    return { ok: true, message: `${merged.length} participante(s) importado(s).`, entries: merged }
  } catch {
    return { ok: false, message: 'Não foi possível ler o JSON. Verifique o arquivo.', entries: loadRanking() }
  }
}
