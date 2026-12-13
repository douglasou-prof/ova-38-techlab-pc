import type { ReactNode } from 'react'
import type { ActionOutcome, AnimationKind } from '../data/cases'

const TITLES: Record<AnimationKind, string> = {
  'ram-clean': 'Limpeza dos contatos da memória',
  'thermal-paste': 'Troca de pasta térmica',
  'psu-swap': 'Substituição da fonte',
  'sata-reconnect': 'Reconexão do cabo SATA',
  'ram-swap': 'Troca do pente de memória',
  'psu-upgrade': 'Upgrade da fonte para 650 W',
  'gpu-reseat': 'Reencaixe da placa de vídeo',
  'disk-swap': 'Troca do disco por SSD',
  'usb-header': 'Reconexão do USB frontal',
  'cmos-battery': 'Troca da bateria CMOS',
}

const OUTCOME_LABEL: Record<ActionOutcome, string> = {
  success: 'Reparo concluído',
  partial: 'Melhora parcial',
  fail: 'Falha persiste',
}

const STYLE = `
.ca-out, .ca-in, .ca-plug, .ca-shake, .ca-grow, .ca-fade, .ca-swap-out, .ca-swap-in, .ca-clock, .ca-spark, .ca-pulse, .ca-slide {
  transform-box: fill-box;
  transform-origin: center;
}
.ca-out { animation: caOut 2.4s ease-in-out infinite; }
.ca-in { animation: caIn 2.4s ease-in-out infinite; }
.ca-plug { animation: caPlug 2.2s ease-in-out infinite; }
.ca-shake { animation: caShake 1.1s ease-in-out infinite; }
.ca-grow { animation: caGrow 2.2s ease-in-out infinite; }
.ca-fade { animation: caFade 2.4s ease-in-out infinite; }
.ca-swap-out { animation: caSwapOut 2.4s ease-in-out infinite; }
.ca-swap-in { animation: caSwapIn 2.4s ease-in-out infinite; }
.ca-clock { animation: caClock 2.4s ease-in-out infinite; }
.ca-spark { animation: caSpark 1.4s ease-in-out infinite; }
.ca-pulse { animation: caPulse 1.8s ease-in-out infinite; }
.ca-slide { animation: caSlide 2.4s ease-in-out infinite; }
@keyframes caOut { 0%, 15% { transform: translateY(0); } 50%, 70% { transform: translateY(-20px); } 100% { transform: translateY(0); } }
@keyframes caIn { 0%, 25% { transform: translateY(-20px); opacity: .2; } 60%, 100% { transform: translateY(0); opacity: 1; } }
@keyframes caPlug { 0%, 20% { transform: translateY(-16px); } 55%, 100% { transform: translateY(0); } }
@keyframes caShake { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-3px); } 40% { transform: translateX(3px); } 60% { transform: translateX(-2px); } 80% { transform: translateX(2px); } }
@keyframes caGrow { 0%, 20% { transform: scale(.2); opacity: .2; } 55%, 85% { transform: scale(1); opacity: 1; } 100% { transform: scale(.2); opacity: .2; } }
@keyframes caFade { 0%, 30% { opacity: .9; } 60%, 100% { opacity: .15; } }
@keyframes caSwapOut { 0%, 15% { transform: translateX(0); opacity: 1; } 45%, 100% { transform: translateX(-26px); opacity: 0; } }
@keyframes caSwapIn { 0%, 35% { transform: translateX(30px); opacity: 0; } 65%, 100% { transform: translateX(0); opacity: 1; } }
@keyframes caClock { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(-300deg); } }
@keyframes caSpark { 0%, 100% { opacity: 0; transform: scale(.4); } 50% { opacity: 1; transform: scale(1.2); } }
@keyframes caPulse { 0%, 100% { opacity: .2; } 50% { opacity: .8; } }
@keyframes caSlide { 0%, 15% { transform: translateX(0); } 55%, 80% { transform: translateX(18px); } 100% { transform: translateX(0); } }
`

function SceneFrame({ children, tone }: { children: ReactNode; tone: string }) {
  return (
    <svg viewBox="0 0 400 230" className="h-auto w-full" role="img" aria-label="Animação do reparo na bancada">
      <defs>
        <linearGradient id="ca-board" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#16342f" />
          <stop offset="100%" stopColor="#0c1f1d" />
        </linearGradient>
        <linearGradient id="ca-case" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="400" height="230" rx="14" fill="#05080f" />
      <g stroke="#1e293b" strokeWidth="0.5" opacity="0.5">
        {Array.from({ length: 10 }, (_, index) => (
          <line key={`v${index}`} x1={index * 44} y1="0" x2={index * 44} y2="230" />
        ))}
        {Array.from({ length: 6 }, (_, index) => (
          <line key={`h${index}`} x1="0" y1={index * 46} x2="400" y2={index * 46} />
        ))}
      </g>
      {/* mesa e gabinete */}
      <rect x="60" y="196" width="300" height="4" rx="2" fill="#334155" />
      <rect x="92" y="24" width="216" height="176" rx="10" fill="url(#ca-case)" stroke={tone} strokeWidth="2" />
      <rect x="104" y="36" width="178" height="152" rx="6" fill="#0b1220" stroke="#334155" />
      <rect x="112" y="44" width="150" height="120" rx="4" fill="url(#ca-board)" stroke="#2dd4bf" strokeOpacity="0.35" />
      <circle cx="248" cy="54" r="3" fill="#f59e0b" />
      <circle cx="248" cy="64" r="3" fill="#22d3ee" />
      <text x="104" y="214" fill="#64748b" fontSize="8" fontFamily="monospace">BANCADA TECHLAB · VISTA LATERAL</text>
      <text x="300" y="214" fill={tone} fontSize="8" fontFamily="monospace" textAnchor="end">REPARO</text>
      {children}
    </svg>
  )
}

function Highlight({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return <rect className="ca-pulse" x={x - 4} y={y - 4} width={w + 8} height={h + 8} rx="4" fill="none" stroke="#22d3ee" strokeWidth="1.5" strokeDasharray="4 3" />
}

function Tag({ x, y, text, color = '#94a3b8' }: { x: number; y: number; text: string; color?: string }) {
  return (
    <text x={x} y={y} fill={color} fontSize="8" fontFamily="monospace" textAnchor="middle">
      {text}
    </text>
  )
}

function RamClean() {
  return (
    <SceneFrame tone="#22d3ee">
      <Highlight x={196} y={78} w={52} h={10} />
      <g>
        <rect x="196" y="78" width="52" height="10" rx="2" fill="#1e293b" stroke="#475569" />
        <rect x="196" y="72" width="52" height="8" rx="1.5" fill="#334155" />
        <text x="222" y="86" fill="#94a3b8" fontSize="5" textAnchor="middle">DDR4</text>
      </g>
      <g className="ca-out">
        <rect x="196" y="72" width="52" height="8" rx="1.5" fill="#f59e0b" stroke="#fbbf24" />
        <g fill="#fde68a">
          {Array.from({ length: 10 }, (_, index) => (
            <rect key={index} x={199 + index * 5} y="72" width="2.5" height="2" />
          ))}
        </g>
      </g>
      <g className="ca-spark" fill="#22d3ee">
        <circle cx="190" cy="70" r="2" />
        <circle cx="214" cy="62" r="1.5" style={{ animationDelay: '0.3s' }} />
        <circle cx="246" cy="66" r="2" style={{ animationDelay: '0.6s' }} />
        <circle cx="230" cy="58" r="1.2" style={{ animationDelay: '0.9s' }} />
      </g>
      <g transform="translate(258 92)">
        <rect x="0" y="0" width="14" height="22" rx="3" fill="#0ea5e9" opacity="0.25" stroke="#38bdf8" />
        <rect x="3" y="4" width="8" height="14" rx="1" fill="#38bdf8" />
      </g>
      <Tag x={222} y={112} text="álcool isopropílico + reencaixe" color="#67e8f9" />
    </SceneFrame>
  )
}

function ThermalPaste() {
  return (
    <SceneFrame tone="#f59e0b">
      <Highlight x={150} y={66} w={54} h={54} />
      <rect x="150" y="66" width="54" height="54" rx="4" fill="#1e293b" stroke="#475569" />
      <text x="177" y="96" fill="#64748b" fontSize="7" textAnchor="middle">CPU</text>
      <circle className="ca-grow" cx="177" cy="93" r="9" fill="#e2e8f0" opacity="0.85" />
      <g className="ca-out">
        <rect x="146" y="58" width="62" height="52" rx="4" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
        {Array.from({ length: 5 }, (_, index) => (
          <line key={index} x1={152} y1={64 + index * 9} x2={202} y2={64 + index * 9} stroke="#64748b" strokeWidth="1.2" />
        ))}
        <circle cx="177" cy="84" r="8" fill="#1e293b" stroke="#64748b" />
      </g>
      <g className="ca-spark" stroke="#fbbf24" strokeWidth="1.2" fill="none">
        <path d="M236 70 q6 -6 12 0 q6 6 12 0" />
        <path d="M236 82 q6 -6 12 0 q6 6 12 0" style={{ animationDelay: '0.4s' }} />
      </g>
      <Tag x={177} y={132} text="limpar → camada fina → apertar em cruz" color="#fcd34d" />
    </SceneFrame>
  )
}

function PsuSwap({ upgrade = false }: { upgrade?: boolean }) {
  return (
    <SceneFrame tone={upgrade ? '#34d399' : '#22d3ee'}>
      <Highlight x={116} y={150} w={74} h={34} />
      <g className="ca-swap-out">
        <rect x="116" y="150" width="74" height="34" rx="3" fill="#1e293b" stroke="#ef4444" strokeWidth="1.5" />
        <circle cx="140" cy="167" r="11" fill="none" stroke="#ef4444" strokeWidth="1.2" />
        <text x="170" y="164" fill="#f87171" fontSize="7" textAnchor="middle">500 W</text>
        <text x="170" y="174" fill="#f87171" fontSize="6" textAnchor="middle">sem 5 VSB</text>
      </g>
      <g className="ca-swap-in">
        <rect x="116" y="150" width="74" height="34" rx="3" fill="#064e3b" stroke="#34d399" strokeWidth="1.5" />
        <circle cx="140" cy="167" r="11" fill="none" stroke="#34d399" strokeWidth="1.2" />
        <text x="170" y="164" fill="#6ee7b7" fontSize="7" textAnchor="middle">{upgrade ? '650 W' : '650 W'}</text>
        <text x="170" y="174" fill="#6ee7b7" fontSize="6" textAnchor="middle">80 Plus Bronze</text>
      </g>
      {upgrade && (
        <g className="ca-spark" fill="#fbbf24">
          <path d="M206 156 l-6 12 h5 l-3 10 9 -13 h-5 l4 -9 z" />
        </g>
      )}
      <Tag x={153} y={142} text={upgrade ? 'folga para picos da GPU' : 'troca da fonte'} color="#6ee7b7" />
    </SceneFrame>
  )
}

function SataReconnect() {
  return (
    <SceneFrame tone="#22d3ee">
      <rect x="270" y="60" width="26" height="58" rx="3" fill="#1e293b" stroke="#475569" />
      <text x="283" y="92" fill="#94a3b8" fontSize="6" textAnchor="middle" transform="rotate(-90 283 92)">SSD SATA</text>
      <Highlight x={206} y={100} w={26} h={14} />
      <rect x="206" y="100" width="26" height="14" rx="2" fill="#0f172a" stroke="#475569" />
      <text x="219" y="110" fill="#64748b" fontSize="5" textAnchor="middle">SATA0</text>
      <path d="M232 107 H270" stroke="#22d3ee" strokeWidth="2" strokeDasharray="6 4" opacity="0.8" />
      <g className="ca-plug">
        <rect x="228" y="103" width="10" height="8" rx="1" fill="#22d3ee" />
        <path d="M232 103 V96" stroke="#22d3ee" strokeWidth="2" />
      </g>
      <circle className="ca-spark" cx="220" cy="107" r="4" fill="#34d399" opacity="0.5" />
      <Tag x={250} y={136} text="dados reconectados · boot = SSD" color="#67e8f9" />
    </SceneFrame>
  )
}

function RamSwap() {
  return (
    <SceneFrame tone="#a78bfa">
      <Highlight x={196} y={72} w={52} h={18} />
      <g className="ca-fade">
        <rect x="196" y="74" width="52" height="10" rx="2" fill="#7f1d1d" stroke="#ef4444" />
        <text x="222" y="82" fill="#fca5a5" fontSize="5" textAnchor="middle">B2 · defeito</text>
      </g>
      <g className="ca-in">
        <rect x="196" y="74" width="52" height="10" rx="2" fill="#065f46" stroke="#34d399" />
        <g fill="#6ee7b7">
          {Array.from({ length: 10 }, (_, index) => (
            <rect key={index} x={199 + index * 5} y="74" width="2.5" height="2" />
          ))}
        </g>
        <text x="222" y="82" fill="#a7f3d0" fontSize="5" textAnchor="middle">novo pente</text>
      </g>
      <Tag x={222} y={108} text="um pente por vez para isolar" color="#c4b5fd" />
    </SceneFrame>
  )
}

function GpuReseat() {
  return (
    <SceneFrame tone="#f59e0b">
      <Highlight x={120} y={118} w={120} h={22} />
      <rect x="112" y="140" width="150" height="6" rx="2" fill="#1e293b" stroke="#475569" />
      <g className="ca-plug">
        <rect x="120" y="118" width="120" height="20" rx="3" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.5" />
        <circle cx="148" cy="128" r="6" fill="none" stroke="#f59e0b" />
        <circle cx="176" cy="128" r="6" fill="none" stroke="#f59e0b" />
        <rect x="196" y="122" width="30" height="12" rx="1" fill="#0f172a" stroke="#475569" />
      </g>
      <circle className="ca-spark" cx="180" cy="140" r="5" fill="#fbbf24" />
      <Tag x={180} y={112} text="encaixe até o clique · fixe no gabinete" color="#fcd34d" />
    </SceneFrame>
  )
}

function DiskSwap() {
  return (
    <SceneFrame tone="#34d399">
      <g className="ca-shake">
        <rect x="262" y="52" width="42" height="54" rx="4" fill="#1e293b" stroke="#ef4444" strokeWidth="1.5" />
        <circle cx="283" cy="74" r="14" fill="none" stroke="#ef4444" />
        <circle cx="283" cy="74" r="4" fill="#ef4444" />
        <text x="283" y="100" fill="#f87171" fontSize="6" textAnchor="middle">clique</text>
      </g>
      <path d="M244 78 H262" stroke="#94a3b8" strokeWidth="1.5" markerEnd="url(#arrow)" />
      <defs>
        <marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0 0 L6 3 L0 6 z" fill="#94a3b8" />
        </marker>
      </defs>
      <g className="ca-in">
        <rect x="196" y="52" width="42" height="54" rx="4" fill="#064e3b" stroke="#34d399" strokeWidth="1.5" />
        <rect x="204" y="62" width="26" height="26" rx="2" fill="#0f172a" stroke="#34d399" />
        <text x="217" y="98" fill="#6ee7b7" fontSize="6" textAnchor="middle">SSD</text>
      </g>
      <Tag x={250} y={126} text="backup antes de qualquer teste" color="#6ee7b7" />
    </SceneFrame>
  )
}

function UsbHeader() {
  return (
    <SceneFrame tone="#22d3ee">
      <rect x="100" y="150" width="24" height="28" rx="3" fill="#1e293b" stroke="#475569" />
      <text x="112" y="167" fill="#94a3b8" fontSize="5" textAnchor="middle">FRONT</text>
      <Highlight x={206} y={150} w={26} h={12} />
      <rect x="206" y="150" width="26" height="12" rx="1.5" fill="#0f172a" stroke="#475569" />
      <text x="219" y="159" fill="#64748b" fontSize="5" textAnchor="middle">F_USB</text>
      <path d="M124 164 C160 164 170 190 206 158" fill="none" stroke="#22d3ee" strokeWidth="2" strokeDasharray="5 4" />
      <g className="ca-plug">
        <rect x="202" y="148" width="12" height="9" rx="1" fill="#22d3ee" />
      </g>
      <circle className="ca-spark" cx="219" cy="156" r="4" fill="#34d399" opacity="0.6" />
      <Tag x={190} y={134} text="painel frontal → header da placa-mãe" color="#67e8f9" />
    </SceneFrame>
  )
}

function CmosBattery() {
  return (
    <SceneFrame tone="#f59e0b">
      <Highlight x={216} y={132} w={26} h={26} />
      <circle cx="229" cy="145" r="13" fill="#1e293b" stroke="#475569" />
      <g className="ca-swap-out">
        <circle cx="229" cy="145" r="11" fill="#7c2d12" stroke="#f59e0b" />
        <text x="229" y="147" fill="#fcd34d" fontSize="5" textAnchor="middle">2,1 V</text>
      </g>
      <g className="ca-swap-in">
        <circle cx="229" cy="145" r="11" fill="#064e3b" stroke="#34d399" />
        <text x="229" y="147" fill="#a7f3d0" fontSize="5" textAnchor="middle">3,0 V</text>
      </g>
      <g className="ca-clock" transform="translate(320 70)">
        <circle cx="0" cy="0" r="18" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.5" />
        <line x1="0" y1="0" x2="0" y2="-11" stroke="#fbbf24" strokeWidth="1.5" />
        <line x1="0" y1="0" x2="7" y2="3" stroke="#fbbf24" strokeWidth="1.5" />
        <text x="0" y="30" fill="#fcd34d" fontSize="6" textAnchor="middle">RTC</text>
      </g>
      <Tag x={229} y={178} text="CR2032 + reconfigurar a BIOS" color="#fcd34d" />
    </SceneFrame>
  )
}

export function CaseAnimation({ kind, outcome }: { kind: AnimationKind; outcome: ActionOutcome }) {
  const tone = outcome === 'success' ? '#34d399' : outcome === 'partial' ? '#f59e0b' : '#f87171'
  const content = (() => {
    switch (kind) {
      case 'ram-clean':
        return <RamClean />
      case 'thermal-paste':
        return <ThermalPaste />
      case 'psu-swap':
        return <PsuSwap />
      case 'sata-reconnect':
        return <SataReconnect />
      case 'ram-swap':
        return <RamSwap />
      case 'psu-upgrade':
        return <PsuSwap upgrade />
      case 'gpu-reseat':
        return <GpuReseat />
      case 'disk-swap':
        return <DiskSwap />
      case 'usb-header':
        return <UsbHeader />
      case 'cmos-battery':
        return <CmosBattery />
      default:
        return <GpuReseat />
    }
  })()

  return (
    <figure className="mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-slate-800 bg-ink-950/70">
      <style>{STYLE}</style>
      {content}
      <figcaption className="flex items-center justify-between gap-2 border-t border-slate-800 px-3 py-2">
        <span className="text-[11px] font-bold text-slate-300">{TITLES[kind]}</span>
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider" style={{ color: tone }}>
          {OUTCOME_LABEL[outcome]}
        </span>
      </figcaption>
    </figure>
  )
}
