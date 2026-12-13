import { describe, expect, it } from 'vitest'
import { checkPlacement, evaluateBuild } from '../lib/compatibility'
import type { BuildState } from '../data/hardware'

function build(overrides: Partial<BuildState> = {}): BuildState {
  return {
    installed: {},
    tools: [],
    pasteApplied: false,
    wristUsed: false,
    screwdriverUsed: false,
    ...overrides,
  }
}

const fullInstalled = {
  cpu: 'cpu-intel',
  cooler: 'cooler-air',
  ram1: 'ram-ddr4',
  ram2: 'ram-ddr4',
  m2: 'ssd-m2',
  pcie: 'gpu-rtx',
  psu: 'psu-650',
  atx24: 'cable-atx',
  eps8: 'cable-eps',
  front: 'cable-front',
} as const

const fullDone = new Set([
  'cpu',
  'paste',
  'cooler',
  'ram1',
  'ram2',
  'm2',
  'pcie',
  'psu',
  'atx24',
  'eps8',
  'front',
] as const)

describe('checkPlacement', () => {
  it('recusa o processador AMD no soquete LGA1700', () => {
    const result = checkPlacement('cpu-amd', 'cpu', build())
    expect(result.ok).toBe(false)
    expect(result.code).toBe('cpu-socket')
    expect(result.severity).toBe('error')
  })

  it('recusa DDR5 no slot DDR4', () => {
    const result = checkPlacement('ram-ddr5', 'ram1', build())
    expect(result.ok).toBe(false)
    expect(result.code).toBe('ram-generation')
  })

  it('exige o slot A2 antes do B2', () => {
    const result = checkPlacement('ram-ddr4', 'ram2', build())
    expect(result.ok).toBe(false)
    expect(result.code).toBe('ram-order')
  })

  it('impede cabo sem fonte instalada', () => {
    const result = checkPlacement('cable-atx', 'atx24', build())
    expect(result.ok).toBe(false)
    expect(result.code).toBe('cable-no-psu')
  })

  it('avisa que a fonte de 500 W fica no limite', () => {
    const result = checkPlacement('psu-500', 'psu', build())
    expect(result.ok).toBe(true)
    expect(result.severity).toBe('warning')
    expect(result.code).toBe('psu-power')
  })

  it('avisa quando o cooler é instalado sem pasta térmica', () => {
    const result = checkPlacement('cooler-air', 'cooler', build({ installed: { cpu: 'cpu-intel' } }))
    expect(result.ok).toBe(true)
    expect(result.severity).toBe('warning')
    expect(result.code).toBe('cooler-no-paste')
  })

  it('recusa peça em slot ocupado', () => {
    const result = checkPlacement('cpu-intel', 'cpu', build({ installed: { cpu: 'cpu-intel' } }))
    expect(result.ok).toBe(false)
    expect(result.code).toBe('occupied')
  })
})

describe('evaluateBuild', () => {
  it('libera energia, POST e boot com montagem completa e fonte de 650 W', () => {
    const result = evaluateBuild(
      build({ installed: { ...fullInstalled }, pasteApplied: true, wristUsed: true, screwdriverUsed: true }),
      fullDone,
    )
    expect(result.canPower).toBe(true)
    expect(result.canPost).toBe(true)
    expect(result.canBoot).toBe(true)
    expect(result.blockers).toHaveLength(0)
    expect(result.warnings).toHaveLength(0)
  })

  it('bloqueia o POST quando falta o EPS da CPU', () => {
    const { eps8: _eps8, ...withoutEps } = fullInstalled
    const result = evaluateBuild(
      build({ installed: withoutEps, pasteApplied: true, wristUsed: true, screwdriverUsed: true }),
      fullDone,
    )
    expect(result.canPower).toBe(false)
    expect(result.blockers.some((issue) => issue.code === 'eps8')).toBe(true)
  })

  it('identifica risco térmico sem pasta térmica', () => {
    const result = evaluateBuild(
      build({ installed: { ...fullInstalled }, wristUsed: true, screwdriverUsed: true }),
      fullDone,
    )
    expect(result.thermalRisk).toBe(true)
    expect(result.canPost).toBe(false)
  })

  it('identifica fonte limitada com 500 W', () => {
    const result = evaluateBuild(
      build({ installed: { ...fullInstalled, psu: 'psu-500' }, pasteApplied: true, wristUsed: true, screwdriverUsed: true }),
      fullDone,
    )
    expect(result.powerLimited).toBe(true)
    expect(result.canPost).toBe(false)
  })

  it('passa o POST mas não o boot quando falta armazenamento', () => {
    const { m2: _m2, ...withoutStorage } = fullInstalled
    const result = evaluateBuild(
      build({ installed: withoutStorage, pasteApplied: true, wristUsed: true, screwdriverUsed: true }),
      fullDone,
    )
    expect(result.canPost).toBe(true)
    expect(result.canBoot).toBe(false)
    expect(result.blockers.some((issue) => issue.code === 'storage')).toBe(true)
  })

  it('exige cabo SATA quando há SSD SATA', () => {
    const { m2: _m2, ...withoutM2 } = fullInstalled
    const result = evaluateBuild(
      build({
        installed: { ...withoutM2, sata: 'ssd-sata' },
        pasteApplied: true,
        wristUsed: true,
        screwdriverUsed: true,
      }),
      fullDone,
    )
    expect(result.canBoot).toBe(false)
    expect(result.blockers.some((issue) => issue.code === 'storage')).toBe(true)
  })
})
