import { CASE_POINTS, HINT_PENALTY, PARTIAL_PENALTY, WRONG_ACTION_PENALTY } from '../data/cases'

export type Rank = {
  nome: string
  min: number
  descricao: string
}

export const RANKS: Rank[] = [
  {
    nome: 'Estagiário',
    min: 0,
    descricao: 'Primeiros contatos com a bancada. Errar faz parte: revise o feedback de cada etapa.',
  },
  {
    nome: 'Técnico Júnior',
    min: 500,
    descricao: 'Você já monta e reconhece os sintomas mais comuns. Refine a ordem e o diagnóstico.',
  },
  {
    nome: 'Técnico Sênior',
    min: 1100,
    descricao: 'Montagem consistente e diagnóstico fundamentado. Boa leitura de POST e BIOS.',
  },
  {
    nome: 'Especialista',
    min: 1500,
    descricao: 'Domínio da bancada, do firmware e do roteiro de diagnóstico. Excelente trabalho.',
  },
]

export function rankFor(score: number): Rank {
  return [...RANKS].reverse().find((rank) => score >= rank.min) ?? RANKS[0]
}

export function nextRank(score: number): Rank | null {
  return RANKS.find((rank) => rank.min > score) ?? null
}

export function caseScore(params: {
  hintsUsed: number
  wrongActions: number
  partialActions: number
  solved: boolean
  secondsSpent: number
}): number {
  if (!params.solved) return 0
  const hintCost = HINT_PENALTY.slice(0, params.hintsUsed).reduce((total, value) => total + value, 0)
  const wrongCost = params.wrongActions * WRONG_ACTION_PENALTY
  const partialCost = params.partialActions * PARTIAL_PENALTY
  const timePenalty = Math.min(20, Math.floor(params.secondsSpent / 90) * 2)
  return Math.max(20, CASE_POINTS - hintCost - wrongCost - partialCost - timePenalty)
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds))
  const minutes = Math.floor(safe / 60)
  const rest = safe % 60
  return `${minutes} min ${String(rest).padStart(2, '0')} s`
}

export function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds))
  return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`
}

export function percent(value: number, max: number): number {
  if (max <= 0) return 0
  return Math.round((value / max) * 100)
}

export function displayName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'Aluno'
  if (parts.length === 1) return parts[0]
  return `${parts[0]} ${parts[parts.length - 1].charAt(0).toUpperCase()}.`
}

export function normalizeName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}
