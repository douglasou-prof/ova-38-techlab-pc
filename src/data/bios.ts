export type BootOption = 'SSD M.2' | 'USB' | 'SATA' | 'Rede'
export type FanProfile = 'Silencioso' | 'Balanceado' | 'Desempenho'

export type BiosState = {
  boot1: BootOption
  boot2: BootOption
  xmp: boolean
  secureBoot: boolean
  fanProfile: FanProfile
}

export const BIOS_DEFAULTS: BiosState = {
  boot1: 'USB',
  boot2: 'SSD M.2',
  xmp: false,
  secureBoot: false,
  fanProfile: 'Silencioso',
}

export const BOOT_OPTIONS: BootOption[] = ['SSD M.2', 'USB', 'SATA', 'Rede']
export const FAN_PROFILES: FanProfile[] = ['Silencioso', 'Balanceado', 'Desempenho']

export type BiosItem = {
  id: string
  label: string
  points: number
  ok: boolean
  message: string
}

export type BiosEvaluation = {
  items: BiosItem[]
  score: number
  maxScore: number
  canBoot: boolean
  bootError: string | null
  warnings: string[]
}

export function evaluateBios(state: BiosState): BiosEvaluation {
  const items: BiosItem[] = [
    {
      id: 'boot1',
      label: 'Primeiro dispositivo de boot',
      points: 60,
      ok: state.boot1 === 'SSD M.2',
      message:
        state.boot1 === 'SSD M.2'
          ? 'O SSD com o sistema é o primeiro da fila.'
          : 'O primeiro dispositivo não tem sistema instalado. A BIOS vai parar em "No Bootable Device".',
    },
    {
      id: 'boot2',
      label: 'Segundo dispositivo de boot',
      points: 20,
      ok: state.boot2 === 'USB',
      message:
        state.boot2 === 'USB'
          ? 'O USB fica como alternativa para manutenção e reinstalação.'
          : 'Deixe o USB em segundo para conseguir iniciar uma mídia de manutenção sem mexer na BIOS.',
    },
    {
      id: 'xmp',
      label: 'Perfil XMP/EXPO',
      points: 60,
      ok: state.xmp,
      message: state.xmp
        ? 'Perfil ativado: a memória sai de 2133 MHz e trabalha na frequência nominal.'
        : 'Sem XMP, a DDR4 fica em 2133 MHz e você perde desempenho.',
    },
    {
      id: 'secure',
      label: 'Secure Boot',
      points: 30,
      ok: state.secureBoot,
      message: state.secureBoot
        ? 'Secure Boot ativo: o firmware só inicia carregadores assinados.'
        : 'Sem Secure Boot, o firmware aceita qualquer carregador; é menos seguro.',
    },
    {
      id: 'fan',
      label: 'Curva da ventoinha',
      points: 30,
      ok: state.fanProfile === 'Balanceado',
      message:
        state.fanProfile === 'Balanceado'
          ? 'Equilíbrio entre ruído e temperatura, adequado para laboratório.'
          : state.fanProfile === 'Desempenho'
            ? 'A curva de desempenho resfria mais, mas o ruído incomoda em sala.'
            : 'A curva silenciosa deixa a CPU mais quente sob carga.',
    },
  ]

  const score = items.reduce((total, item) => total + (item.ok ? item.points : 0), 0)
  const canBoot = state.boot1 === 'SSD M.2'
  const warnings = items.filter((item) => !item.ok && item.id !== 'boot1').map((item) => item.message)

  return {
    items,
    score,
    maxScore: items.reduce((total, item) => total + item.points, 0),
    canBoot,
    bootError: canBoot ? null : 'A BIOS não encontrou um sistema no dispositivo escolhido.',
    warnings,
  }
}
