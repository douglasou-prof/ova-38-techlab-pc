import { beforeEach, describe, expect, it } from 'vitest'
import { CASES } from '../data/cases'
import { totalMaxScore, useGameStore } from '../store/useGameStore'

function state() {
  return useGameStore.getState()
}

beforeEach(() => {
  window.localStorage.clear()
  state().reset()
})

describe('fluxo integrado da sessão', () => {
  it('calcula o teto total em 1.820 pontos', () => {
    expect(totalMaxScore()).toBe(1820)
  })

  it('monta, passa no POST, salva a BIOS e conclui os dez casos', () => {
    state().startSession({ nome: 'Ana Beatriz Souza', turma: '2º ano', mode: 'aluno' })
    expect(state().phase).toBe('assembly')

    state().useTool('wrist')
    expect(state().doneSteps).toContain('wrist')
    expect(state().placePart('cpu-intel', 'cpu').ok).toBe(true)
    state().useTool('paste')
    expect(state().doneSteps).toContain('paste')
    expect(state().placePart('cooler-air', 'cooler').ok).toBe(true)
    expect(state().placePart('ram-ddr4', 'ram1').ok).toBe(true)
    expect(state().placePart('ram-ddr4', 'ram2').ok).toBe(true)
    expect(state().placePart('ssd-m2', 'm2').ok).toBe(true)
    expect(state().placePart('gpu-rtx', 'pcie').ok).toBe(true)
    expect(state().placePart('psu-650', 'psu').ok).toBe(true)
    expect(state().placePart('cable-atx', 'atx24').ok).toBe(true)
    expect(state().placePart('cable-eps', 'eps8').ok).toBe(true)
    expect(state().placePart('cable-front', 'front').ok).toBe(true)
    state().useTool('screwdriver')

    state().powerOn()
    expect(state().postState).toBe('ok')

    state().goBios()
    state().setBoot('boot1', 'SSD M.2')
    state().setBoot('boot2', 'USB')
    state().setBios({ xmp: true, secureBoot: true })
    state().setFan('Balanceado')
    const bios = state().saveBios()
    expect(bios.canBoot).toBe(true)
    expect(state().biosSaved).toBe(true)
    expect(state().biosScore).toBe(200)

    state().goArena()
    for (const item of CASES) {
      state().inspectCase(item.id, item.inspecoes[0].id)
      state().applyCaseAction(item.id, item.correta)
      expect(state().cases[item.id].resolvido).toBe(true)
      expect(state().cases[item.id].pontos).toBeGreaterThanOrEqual(20)
      state().nextCase()
    }

    expect(state().phase).toBe('result')
    expect(state().finished).toBe(true)
    expect(state().arenaScore).toBeGreaterThan(0)
    expect(state().score).toBe(state().assemblyScore + state().biosScore + state().arenaScore)
    expect(state().rankingPosition).toBe(1)
    expect(state().isRecord).toBe(true)
  })

  it('recusa DDR5 e reduz o multiplicador', () => {
    state().startSession({ nome: 'Bruno Lima', turma: '', mode: 'aluno' })
    const result = state().placePart('ram-ddr5', 'ram1')
    expect(result.ok).toBe(false)
    expect(state().errors).toBe(1)
    expect(state().multiplier).toBe(0.9)
  })

  it('não deixa ligar sem o painel frontal', () => {
    state().startSession({ nome: 'Carla Dias', turma: '', mode: 'aluno' })
    state().placePart('psu-650', 'psu')
    state().placePart('cable-atx', 'atx24')
    state().placePart('cable-eps', 'eps8')
    state().powerOn()
    expect(state().postState).toBe('failed')
    expect(state().postMessage).toContain('POWER SW')
  })

  it('não grava ranking no modo professor', () => {
    state().startSession({ nome: 'Professor Douglas', turma: '', mode: 'professor' })
    state().finish()
    expect(state().phase).toBe('result')
    expect(state().ranking).toHaveLength(0)
  })

  it('só avança de caso depois de resolver o atual', () => {
    state().startSession({ nome: 'Davi Rocha', turma: '', mode: 'aluno' })
    state().goArena()
    state().nextCase()
    expect(state().caseIndex).toBe(0)
    state().applyCaseAction(CASES[0].id, CASES[0].correta)
    state().nextCase()
    expect(state().caseIndex).toBe(1)
  })
})
