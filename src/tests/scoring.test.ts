import { describe, expect, it } from 'vitest'
import { caseScore, displayName, formatClock, formatDuration, nextRank, normalizeName, percent, rankFor } from '../lib/scoring'

describe('caseScore', () => {
  it('vale 100 pontos sem dicas, erros ou tempo excessivo', () => {
    expect(caseScore({ hintsUsed: 0, wrongActions: 0, partialActions: 0, solved: true, secondsSpent: 0 })).toBe(100)
  })

  it('desconta as dicas na ordem 15, 25 e 35', () => {
    expect(caseScore({ hintsUsed: 1, wrongActions: 0, partialActions: 0, solved: true, secondsSpent: 0 })).toBe(85)
    expect(caseScore({ hintsUsed: 2, wrongActions: 0, partialActions: 0, solved: true, secondsSpent: 0 })).toBe(60)
    expect(caseScore({ hintsUsed: 3, wrongActions: 0, partialActions: 0, solved: true, secondsSpent: 0 })).toBe(25)
  })

  it('desconta 30 por erro e 10 por melhora parcial', () => {
    expect(caseScore({ hintsUsed: 0, wrongActions: 1, partialActions: 0, solved: true, secondsSpent: 0 })).toBe(70)
    expect(caseScore({ hintsUsed: 0, wrongActions: 0, partialActions: 2, solved: true, secondsSpent: 0 })).toBe(80)
  })

  it('aplica até 20 pontos de desconto por tempo', () => {
    expect(caseScore({ hintsUsed: 0, wrongActions: 0, partialActions: 0, solved: true, secondsSpent: 90 })).toBe(98)
    expect(caseScore({ hintsUsed: 0, wrongActions: 0, partialActions: 0, solved: true, secondsSpent: 3600 })).toBe(80)
  })

  it('nunca fica abaixo de 20 quando o caso é resolvido e zera quando não é', () => {
    expect(caseScore({ hintsUsed: 3, wrongActions: 3, partialActions: 3, solved: true, secondsSpent: 3600 })).toBe(20)
    expect(caseScore({ hintsUsed: 0, wrongActions: 0, partialActions: 0, solved: false, secondsSpent: 0 })).toBe(0)
  })
})

describe('patentes', () => {
  it('aplica os limites de pontuação', () => {
    expect(rankFor(0).nome).toBe('Estagiário')
    expect(rankFor(499).nome).toBe('Estagiário')
    expect(rankFor(500).nome).toBe('Técnico Júnior')
    expect(rankFor(1100).nome).toBe('Técnico Sênior')
    expect(rankFor(1500).nome).toBe('Especialista')
    expect(rankFor(9999).nome).toBe('Especialista')
  })

  it('indica a próxima patente', () => {
    expect(nextRank(0)?.nome).toBe('Técnico Júnior')
    expect(nextRank(500)?.nome).toBe('Técnico Sênior')
    expect(nextRank(1500)).toBeNull()
  })
})

describe('formatação', () => {
  it('formata duração e relógio', () => {
    expect(formatDuration(0)).toBe('0 min 00 s')
    expect(formatDuration(125)).toBe('2 min 05 s')
    expect(formatClock(65)).toBe('01:05')
    expect(formatClock(-3)).toBe('00:00')
  })

  it('calcula percentual com proteção para divisor zero', () => {
    expect(percent(50, 200)).toBe(25)
    expect(percent(10, 0)).toBe(0)
  })

  it('exibe nome curto e normaliza para o ranking', () => {
    expect(displayName('Ana Beatriz Souza')).toBe('Ana S.')
    expect(displayName('Ana')).toBe('Ana')
    expect(displayName('')).toBe('Aluno')
    expect(normalizeName('José  da Silva!')).toBe('jose da silva')
  })
})
