import type { KeyboardEvent } from 'react'
import { PART_BY_ID, type PartId, type SlotId } from '../data/hardware'

type BenchSvgProps = {
  installed: Partial<Record<SlotId, PartId>>
  selectedPart: PartId | null
  onPlace: (slotId: SlotId) => void
  onRemove: (slotId: SlotId) => void
  powered: boolean
  poweredGood: boolean
  highlightSlot?: SlotId | null
}

const slotBoxes: Record<SlotId, { x: number; y: number; w: number; h: number; label: string; rx?: number }> = {
  cpu: { x: 300, y: 130, w: 100, h: 100, label: 'CPU', rx: 8 },
  cooler: { x: 286, y: 116, w: 128, h: 128, label: 'COOLER', rx: 64 },
  ram1: { x: 558, y: 118, w: 28, h: 164, label: 'A2', rx: 5 },
  ram2: { x: 600, y: 118, w: 28, h: 164, label: 'B2', rx: 5 },
  m2: { x: 418, y: 256, w: 144, h: 18, label: 'M.2', rx: 3 },
  pcie: { x: 268, y: 350, w: 360, h: 20, label: 'PCIe x16', rx: 3 },
  psu: { x: 68, y: 388, w: 152, h: 124, label: 'FONTE', rx: 8 },
  atx24: { x: 678, y: 168, w: 24, h: 94, label: 'ATX', rx: 4 },
  eps8: { x: 250, y: 84, w: 92, h: 18, label: 'EPS', rx: 3 },
  sata: { x: 700, y: 386, w: 140, h: 122, label: 'SSD SATA', rx: 8 },
  sataCable: { x: 652, y: 304, w: 46, h: 66, label: 'SATA', rx: 4 },
  front: { x: 638, y: 448, w: 86, h: 26, label: 'POWER SW', rx: 4 },
}

function isCompatibleTarget(selectedPart: PartId | null, slotId: SlotId): boolean {
  if (!selectedPart) return false
  const part = PART_BY_ID[selectedPart]
  return Boolean(part && part.slot === slotId)
}

export function BenchSvg({ installed, selectedPart, onPlace, onRemove, powered, poweredGood, highlightSlot }: BenchSvgProps) {
  const keyHandler = (slotId: SlotId) => (event: KeyboardEvent<SVGGElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onPlace(slotId)
    }
  }

  const renderSlot = (slotId: SlotId) => {
    const box = slotBoxes[slotId]
    const partId = installed[slotId]
    const target = isCompatibleTarget(selectedPart, slotId)
    const occupied = Boolean(partId)
    const highlighted = highlightSlot === slotId
    // O cooler é um anel ao redor da CPU. Sem CPU, a CPU precisa ficar por cima
    // para receber o clique; com a CPU instalada, o cooler assume o centro.
    const isCooler = slotId === 'cooler'
    const labelY = isCooler ? box.y + 14 : box.y + box.h / 2 + 3
    return (
      <g
        key={slotId}
        role="button"
        tabIndex={0}
        aria-label={`${box.label}${occupied ? `, ocupado por ${partId ? PART_BY_ID[partId].nome : ''}` : ', vazio'}`}
        onClick={() => (occupied ? onRemove(slotId) : onPlace(slotId))}
        onKeyDown={keyHandler(slotId)}
        className="cursor-pointer outline-none"
      >
        <rect
          x={box.x}
          y={box.y}
          width={box.w}
          height={box.h}
          rx={box.rx ?? 6}
          fill={occupied ? 'rgba(15, 23, 42, 0.35)' : 'rgba(2, 6, 23, 0.35)'}
          stroke={highlighted ? '#f59e0b' : target ? '#22d3ee' : occupied ? 'rgba(52, 211, 153, 0.55)' : 'rgba(148, 163, 184, 0.35)'}
          strokeWidth={highlighted ? 3.4 : target ? 2.4 : 1.2}
          strokeDasharray={occupied ? undefined : '5 5'}
          className={highlighted || target ? 'animate-pulseGlow' : undefined}
        />
        {!occupied && (
          <text x={box.x + box.w / 2} y={labelY} textAnchor="middle" fontSize={box.w < 40 ? 8 : 9} fontWeight={800} fill="rgba(148,163,184,0.75)" style={{ pointerEvents: 'none' }}>
            {box.label}
          </text>
        )}
        {occupied && (
          <g style={{ pointerEvents: 'none' }}>
            <circle cx={box.x + box.w - 7} cy={box.y + 7} r={6} fill="#0f172a" stroke="#334155" />
            <text x={box.x + box.w - 7} y={box.y + 10} textAnchor="middle" fontSize={9} fill="#94a3b8">
              ×
            </text>
          </g>
        )}
        <title>{occupied ? `Clique para remover ${partId ? PART_BY_ID[partId].nome : ''}` : `Clique para instalar no ${box.label}`}</title>
      </g>
    )
  }

  const fanSpin = powered ? 'animate-[spin_1.6s_linear_infinite]' : ''

  return (
    <svg viewBox="0 0 900 620" className="h-auto w-full select-none" role="img" aria-label="Bancada 2.5D com gabinete aberto, placa-mãe, slots e componentes instalados">
      <defs>
        <linearGradient id="case" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#111827" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
        <linearGradient id="board" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0f3b36" />
          <stop offset="100%" stopColor="#052e2b" />
        </linearGradient>
        <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <linearGradient id="gpu" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="55%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#312e81" />
        </linearGradient>
        <radialGradient id="fan" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#0e7490" stopOpacity="0.15" />
        </radialGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Gabinete */}
      <rect x={24} y={16} width={852} height={588} rx={22} fill="url(#case)" stroke="#334155" strokeWidth={2} />
      <rect x={44} y={36} width={812} height={548} rx={14} fill="none" stroke="rgba(148,163,184,0.18)" strokeDasharray="3 7" />
      <text x={64} y={64} fontSize={11} fontWeight={800} fill="#64748b" letterSpacing={2}>
        GABINETE mATX · PAINEL LATERAL ABERTO
      </text>

      {/* Ventoinhas */}
      <g transform="translate(430 76)">
        <circle r={30} fill="#0f172a" stroke="#334155" strokeWidth={2} />
        <g className={fanSpin} style={{ transformOrigin: '0px 0px' }}>
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <rect key={angle} x={-3} y={-24} width={6} height={22} rx={3} fill="url(#fan)" transform={`rotate(${angle})`} />
          ))}
        </g>
        <circle r={5} fill="#22d3ee" opacity={powered ? 1 : 0.4} />
      </g>
      <g transform="translate(740 140)">
        <circle r={26} fill="#0f172a" stroke="#334155" strokeWidth={2} />
        <g className={fanSpin} style={{ transformOrigin: '0px 0px' }}>
          {[0, 72, 144, 216, 288].map((angle) => (
            <rect key={angle} x={-2.5} y={-20} width={5} height={18} rx={2.5} fill="url(#fan)" transform={`rotate(${angle})`} />
          ))}
        </g>
        <circle r={4} fill="#22d3ee" opacity={powered ? 1 : 0.4} />
      </g>

      {/* Placa-mãe */}
      <rect x={236} y={78} width={462} height={408} rx={12} fill="url(#board)" stroke="#134e4a" strokeWidth={2} />
      <text x={252} y={104} fontSize={9} fontWeight={800} fill="#5eead4" letterSpacing={1.2}>
        ASUS PRIME B760M-A DDR4 · LGA1700
      </text>
      <text x={252} y={470} fontSize={8} fill="#2dd4bf" opacity={0.7}>
        CHIPSET INTEL B760 · mATX
      </text>

      {/* Trilhas decorativas */}
      <path d="M320 230 H520 V320 H650" fill="none" stroke="rgba(45,212,191,0.18)" strokeWidth={2} />
      <path d="M320 245 H540 V360" fill="none" stroke="rgba(45,212,191,0.12)" strokeWidth={2} />

      {/* Slots */}
      {(
        installed.cpu
          ? ['cpu', 'cooler', 'ram1', 'ram2', 'm2', 'pcie', 'psu', 'atx24', 'eps8', 'sata', 'sataCable', 'front']
          : ['cooler', 'cpu', 'ram1', 'ram2', 'm2', 'pcie', 'psu', 'atx24', 'eps8', 'sata', 'sataCable', 'front']
      ).map((slotId) => renderSlot(slotId as SlotId))}

      {/* Peças instaladas */}
      {installed.cpu && (
        <g style={{ pointerEvents: 'none' }}>
          <rect x={312} y={142} width={76} height={76} rx={6} fill="url(#metal)" stroke="#94a3b8" />
          <rect x={322} y={152} width={56} height={56} rx={3} fill="#0f172a" stroke="#475569" />
          <text x={350} y={176} textAnchor="middle" fontSize={9} fontWeight={800} fill="#e2e8f0">
            {installed.cpu === 'cpu-amd' ? 'AM4' : 'LGA1700'}
          </text>
          <text x={350} y={192} textAnchor="middle" fontSize={8} fill="#94a3b8">
            {installed.cpu === 'cpu-amd' ? 'Ryzen 5' : 'i5-13600K'}
          </text>
        </g>
      )}

      {installed.cooler && (
        <g style={{ pointerEvents: 'none' }}>
          <circle cx={350} cy={180} r={58} fill="#0b1120" stroke="#475569" strokeWidth={3} />
          <g className={fanSpin} style={{ transformOrigin: '350px 180px' }}>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
              <path key={angle} d="M350 180 L350 130 Q365 135 362 150 Z" fill="url(#fan)" transform={`rotate(${angle} 350 180)`} />
            ))}
          </g>
          <circle cx={350} cy={180} r={10} fill="#1e293b" stroke="#22d3ee" />
          <text x={350} y={250} textAnchor="middle" fontSize={8} fontWeight={800} fill="#67e8f9">
            COOLER
          </text>
        </g>
      )}

      {installed.ram1 && (
        <g style={{ pointerEvents: 'none' }}>
          <rect x={560} y={124} width={24} height={152} rx={4} fill="#1e1b4b" stroke="#a78bfa" />
          <text x={572} y={170} textAnchor="middle" fontSize={8} fontWeight={800} fill="#ddd6fe" transform="rotate(90 572 170)">
            {installed.ram1 === 'ram-ddr5' ? 'DDR5 16GB' : 'DDR4 8GB'}
          </text>
          <rect x={560} y={124} width={24} height={12} fill="#a78bfa" opacity={0.65} />
        </g>
      )}
      {installed.ram2 && (
        <g style={{ pointerEvents: 'none' }}>
          <rect x={602} y={124} width={24} height={152} rx={4} fill="#1e1b4b" stroke="#a78bfa" />
          <text x={614} y={170} textAnchor="middle" fontSize={8} fontWeight={800} fill="#ddd6fe" transform="rotate(90 614 170)">
            DDR4 8GB
          </text>
          <rect x={602} y={124} width={24} height={12} fill="#a78bfa" opacity={0.65} />
        </g>
      )}

      {installed.m2 && (
        <g style={{ pointerEvents: 'none' }}>
          <rect x={424} y={258} width={132} height={14} rx={3} fill="#064e3b" stroke="#34d399" />
          <text x={490} y={269} textAnchor="middle" fontSize={7} fontWeight={800} fill="#a7f3d0">
            SSD NVMe 500GB
          </text>
        </g>
      )}

      {installed.pcie && (
        <g style={{ pointerEvents: 'none' }}>
          <rect x={264} y={306} width={368} height={68} rx={7} fill="url(#gpu)" stroke="#818cf8" />
          <circle cx={330} cy={340} r={19} fill="#0f172a" stroke="#475569" />
          <circle cx={420} cy={340} r={19} fill="#0f172a" stroke="#475569" />
          <circle cx={510} cy={340} r={19} fill="#0f172a" stroke="#475569" />
          <text x={560} y={336} fontSize={8} fontWeight={800} fill="#c7d2fe">
            RTX 3070
          </text>
          <text x={560} y={348} fontSize={7} fill="#818cf8">
            220 W
          </text>
        </g>
      )}

      {installed.psu && (
        <g style={{ pointerEvents: 'none' }}>
          <rect x={72} y={392} width={144} height={116} rx={7} fill="#0b1120" stroke="#475569" strokeWidth={2} />
          <circle cx={126} cy={450} r={30} fill="#0f172a" stroke="#334155" />
          <g className={fanSpin} style={{ transformOrigin: '126px 450px' }}>
            {[0, 72, 144, 216, 288].map((angle) => (
              <rect key={angle} x={-2.5} y={-22} width={5} height={20} rx={2.5} fill="#64748b" transform={`rotate(${angle} 126 450)`} />
            ))}
          </g>
          <text x={144} y={414} textAnchor="middle" fontSize={9} fontWeight={800} fill="#e2e8f0">
            {installed.psu === 'psu-500' ? '500 W' : '650 W'}
          </text>
          <text x={144} y={426} textAnchor="middle" fontSize={7} fill="#94a3b8">
            80 PLUS
          </text>
        </g>
      )}

      {installed.sata && (
        <g style={{ pointerEvents: 'none' }}>
          <rect x={714} y={400} width={112} height={84} rx={6} fill="#0f172a" stroke="#34d399" />
          <rect x={724} y={410} width={92} height={54} rx={4} fill="#064e3b" />
          <text x={770} y={442} textAnchor="middle" fontSize={8} fontWeight={800} fill="#a7f3d0">
            SSD SATA 480GB
          </text>
          <text x={770} y={472} textAnchor="middle" fontSize={7} fill="#34d399">
            SATA III
          </text>
        </g>
      )}

      {installed.front && (
        <g style={{ pointerEvents: 'none' }}>
          <rect x={642} y={452} width={78} height={18} rx={3} fill="#052e2b" stroke="#34d399" />
          <text x={681} y={465} textAnchor="middle" fontSize={7} fontWeight={800} fill="#a7f3d0">
            POWER SW
          </text>
        </g>
      )}

      {/* Cabos */}
      {installed.atx24 && (
        <path d="M150 470 C230 470 300 470 330 430 L680 215" fill="none" stroke="#f59e0b" strokeWidth={7} strokeLinecap="round" opacity={0.9} filter="url(#glow)" style={{ pointerEvents: 'none' }} />
      )}
      {installed.eps8 && (
        <path d="M150 420 C210 360 230 180 296 94" fill="none" stroke="#f59e0b" strokeWidth={5} strokeLinecap="round" opacity={0.85} filter="url(#glow)" style={{ pointerEvents: 'none' }} />
      )}
      {installed.sataCable && (
        <path d="M180 500 C320 560 560 540 675 336" fill="none" stroke="#fb7185" strokeWidth={4} strokeLinecap="round" opacity={0.85} style={{ pointerEvents: 'none' }} />
      )}
      {installed.front && (
        <path d="M681 470 C681 500 600 520 520 520" fill="none" stroke="#34d399" strokeWidth={3} strokeLinecap="round" opacity={0.7} style={{ pointerEvents: 'none' }} />
      )}

      {/* LEDs de status */}
      <circle cx={64} cy={584} r={5} fill={powered ? (poweredGood ? '#34d399' : '#fb7185') : '#334155'} className={powered ? 'animate-pulseGlow' : undefined} />
      <text x={78} y={588} fontSize={8} fontWeight={700} fill={powered ? (poweredGood ? '#34d399' : '#fb7185') : '#64748b'}>
        {powered ? (poweredGood ? 'POWER OK' : 'VERIFICAR') : 'DESLIGADO'}
      </text>
      <text x={840} y={588} textAnchor="end" fontSize={8} fill="#475569">
        Clique em um slot vazio para instalar · clique na peça para remover
      </text>
    </svg>
  )
}
