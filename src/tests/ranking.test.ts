import { beforeEach, describe, expect, it } from 'vitest'
import { clearRanking, exportRanking, importRanking, loadRanking, registerScore, top10 } from '../lib/ranking'

beforeEach(() => {
  clearRanking()
  window.localStorage.clear()
})

describe('ranking local', () => {
  it('registra a primeira pontuação e marca recorde', () => {
    const result = registerScore({ nome: 'Ana Beatriz Souza', turma: '2º ano', pontuacao: 800, tempoSegundos: 300 })
    expect(result.entry.melhorPontuacao).toBe(800)
    expect(result.entry.tentativas).toBe(1)
    expect(result.position).toBe(1)
    expect(result.isRecord).toBe(true)
    expect(loadRanking()).toHaveLength(1)
  })

  it('não substitui o recorde por pontuação menor, mas conta a tentativa', () => {
    registerScore({ nome: 'Ana Beatriz Souza', pontuacao: 800, tempoSegundos: 300 })
    const result = registerScore({ nome: 'Ana Beatriz Souza', pontuacao: 700, tempoSegundos: 200 })
    expect(result.entry.melhorPontuacao).toBe(800)
    expect(result.entry.menorTempoSegundos).toBe(300)
    expect(result.entry.tentativas).toBe(2)
    expect(result.isRecord).toBe(false)
  })

  it('substitui o recorde e o tempo quando a pontuação é maior', () => {
    registerScore({ nome: 'Ana Beatriz Souza', pontuacao: 800, tempoSegundos: 300 })
    const result = registerScore({ nome: 'Ana Beatriz Souza', pontuacao: 900, tempoSegundos: 250 })
    expect(result.entry.melhorPontuacao).toBe(900)
    expect(result.entry.menorTempoSegundos).toBe(250)
    expect(result.isRecord).toBe(true)
  })

  it('desempata pelo menor tempo em pontuações iguais', () => {
    registerScore({ nome: 'Ana Beatriz Souza', pontuacao: 800, tempoSegundos: 300 })
    const result = registerScore({ nome: 'Ana Beatriz Souza', pontuacao: 800, tempoSegundos: 220 })
    expect(result.entry.menorTempoSegundos).toBe(220)
    expect(result.entry.tentativas).toBe(2)
  })

  it('agrupa pelo nome normalizado', () => {
    registerScore({ nome: 'José da Silva', pontuacao: 500, tempoSegundos: 400 })
    const result = registerScore({ nome: 'JOSE DA SILVA', pontuacao: 600, tempoSegundos: 380 })
    expect(loadRanking()).toHaveLength(1)
    expect(result.entry.melhorPontuacao).toBe(600)
  })

  it('limita o Top 10 e ordena por pontuação', () => {
    for (let index = 0; index < 12; index += 1) {
      registerScore({ nome: `Aluno ${index}`, pontuacao: index * 100, tempoSegundos: 300 })
    }
    const top = top10(loadRanking())
    expect(top).toHaveLength(10)
    expect(top[0].melhorPontuacao).toBe(1100)
    expect(top[9].melhorPontuacao).toBe(200)
  })

  it('calcula a distância até o Top 10', () => {
    for (let index = 0; index < 10; index += 1) {
      registerScore({ nome: `Aluno ${index}`, pontuacao: 1000 + index * 10, tempoSegundos: 300 })
    }
    const result = registerScore({ nome: 'Novato', pontuacao: 900, tempoSegundos: 500 })
    expect(result.position).toBe(11)
    expect(result.pointsToTop10).toBe(101)
  })

  it('exporta e importa o ranking em JSON', () => {
    registerScore({ nome: 'Ana Beatriz Souza', pontuacao: 800, tempoSegundos: 300 })
    const raw = exportRanking()
    clearRanking()
    expect(loadRanking()).toHaveLength(0)
    const result = importRanking(raw)
    expect(result.ok).toBe(true)
    expect(result.entries).toHaveLength(1)
  })

  it('rejeita arquivos inválidos', () => {
    expect(importRanking('não é json').ok).toBe(false)
    expect(importRanking('[]').ok).toBe(false)
    expect(importRanking('{"nome":"x"}').ok).toBe(false)
  })
})
