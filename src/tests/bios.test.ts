import { describe, expect, it } from 'vitest'
import { BIOS_DEFAULTS, evaluateBios, type BiosState } from '../data/bios'

const correct: BiosState = {
  boot1: 'SSD M.2',
  boot2: 'USB',
  xmp: true,
  secureBoot: true,
  fanProfile: 'Balanceado',
}

describe('evaluateBios', () => {
  it('zera a pontuação com a configuração padrão', () => {
    const result = evaluateBios(BIOS_DEFAULTS)
    expect(result.score).toBe(0)
    expect(result.canBoot).toBe(false)
    expect(result.bootError).toBeTruthy()
  })

  it('soma 200 pontos com boot, XMP, Secure Boot e ventoinha corretos', () => {
    const result = evaluateBios(correct)
    expect(result.score).toBe(200)
    expect(result.maxScore).toBe(200)
    expect(result.canBoot).toBe(true)
    expect(result.bootError).toBeNull()
    expect(result.items.every((item) => item.ok)).toBe(true)
  })

  it('não permite boot quando o primeiro dispositivo não é o SSD', () => {
    const result = evaluateBios({ ...correct, boot1: 'Rede' })
    expect(result.canBoot).toBe(false)
    expect(result.score).toBe(140)
  })

  it('penaliza XMP desligado e ventoinha silenciosa', () => {
    const result = evaluateBios({ ...correct, xmp: false, fanProfile: 'Silencioso' })
    expect(result.score).toBe(110)
    expect(result.warnings.length).toBe(2)
    expect(result.canBoot).toBe(true)
  })
})
