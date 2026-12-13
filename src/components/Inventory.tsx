import {
  Cable,
  Cpu,
  Droplets,
  Fan,
  FlaskConical,
  Hand,
  HardDrive,
  MemoryStick,
  MonitorPlay,
  Power,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import { PARTS, TOOLS, type PartId, type ToolId } from '../data/hardware'

const partIcons: Record<string, LucideIcon> = {
  cpu: Cpu,
  fan: Fan,
  memory: MemoryStick,
  drive: HardDrive,
  gpu: MonitorPlay,
  power: Power,
  cable: Cable,
}

const toolIcons: Record<string, LucideIcon> = {
  wrist: Hand,
  screwdriver: Wrench,
  paste: Droplets,
  isopropyl: FlaskConical,
}

export function Inventory({
  selectedPart,
  selectedTool,
  usedParts,
  onSelectPart,
  onSelectTool,
  onUseTool,
  toolsUsed,
}: {
  selectedPart: PartId | null
  selectedTool: ToolId | null
  usedParts: Record<PartId, number>
  onSelectPart: (partId: PartId | null) => void
  onSelectTool: (toolId: ToolId | null) => void
  onUseTool: (toolId: ToolId) => void
  toolsUsed: ToolId[]
}) {
  return (
    <div className="space-y-4">
      <section>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="label">Componentes e cabos</h3>
          <span className="text-[10px] text-slate-600">clique para selecionar · role para ver mais</span>
        </div>
        <div className="grid max-h-[340px] grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:max-h-[430px] lg:grid-cols-1">
          {PARTS.map((part) => {
            const Icon = partIcons[part.icon] ?? Cpu
            const remaining = usedParts[part.id] ?? 0
            const selected = selectedPart === part.id
            const disabled = remaining <= 0
            return (
              <button
                key={part.id}
                type="button"
                disabled={disabled}
                onClick={() => onSelectPart(selected ? null : part.id)}
                aria-pressed={selected}
                className={`flex items-start gap-2 rounded-xl border px-2.5 py-2 text-left transition ${
                  selected
                    ? 'border-neon-cyan/70 bg-neon-cyan/15 shadow-glow'
                    : disabled
                      ? 'border-slate-800/60 bg-ink-900/40 opacity-45'
                      : 'border-slate-800 bg-ink-800/40 hover:border-slate-600 hover:bg-ink-800/70'
                }`}
              >
                <span className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg ${selected ? 'bg-neon-cyan/20 text-neon-cyan' : 'bg-ink-950/70 text-slate-400'}`}>
                  <Icon size={15} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-start justify-between gap-1">
                    <span className="text-xs font-bold leading-tight text-slate-200">{part.nome}</span>
                    <span className="shrink-0 rounded border border-slate-700 px-1 py-0.5 font-mono text-[9px] text-slate-400">×{remaining}</span>
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] text-slate-500">{part.specs}</span>
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="label">Ferramentas e insumos</h3>
          <span className="text-[10px] text-slate-600">boas práticas</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {TOOLS.map((tool) => {
            const Icon = toolIcons[tool.icon] ?? Wrench
            const selected = selectedTool === tool.id
            const used = toolsUsed.includes(tool.id)
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => {
                  onSelectTool(tool.id)
                  onUseTool(tool.id)
                }}
                aria-pressed={selected}
                className={`rounded-xl border px-2 py-2 text-left transition ${
                  selected ? 'border-neon-emerald/70 bg-neon-emerald/15' : used ? 'border-slate-800 bg-ink-900/40 opacity-60' : 'border-slate-800 bg-ink-800/40 hover:border-slate-600'
                }`}
                title={tool.descricao}
              >
                <span className={`flex items-center gap-1.5 text-[11px] font-bold ${selected ? 'text-neon-emerald' : 'text-slate-300'}`}>
                  <Icon size={14} aria-hidden="true" />
                  {tool.nome}
                </span>
                <span className="mt-0.5 block text-[9px] leading-snug text-slate-500">{used ? 'usado' : 'clique para usar'}</span>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
