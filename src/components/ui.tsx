import { useEffect, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Lightbulb,
  Trophy,
  X,
  type LucideIcon,
} from 'lucide-react'

export function Panel({
  children,
  className = '',
  title,
  subtitle,
  icon: Icon,
  actions,
}: {
  children: ReactNode
  className?: string
  title?: string
  subtitle?: string
  icon?: LucideIcon
  actions?: ReactNode
}) {
  return (
    <section className={`surface ${className}`}>
      {(title || actions) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/70 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            {title && (
              <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-[0.12em] text-slate-200">
                {Icon && <Icon size={16} className="text-neon-cyan" aria-hidden="true" />}
                {title}
              </h2>
            )}
            {subtitle && <p className="mt-1 text-xs leading-relaxed text-slate-500">{subtitle}</p>}
          </div>
          {actions}
        </header>
      )}
      {children}
    </section>
  )
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: LucideIcon
  tone?: 'cyan' | 'emerald' | 'slate' | 'rose' | 'amber' | 'violet'
}

const toneClasses: Record<NonNullable<ButtonProps['tone']>, string> = {
  cyan: 'border-neon-cyan/40 bg-neon-cyan/10 text-neon-cyan hover:bg-neon-cyan/20',
  emerald: 'border-neon-emerald/40 bg-neon-emerald/10 text-neon-emerald hover:bg-neon-emerald/20',
  slate: 'border-slate-700 bg-slate-800/60 text-slate-200 hover:bg-slate-700/70',
  rose: 'border-neon-rose/40 bg-neon-rose/10 text-neon-rose hover:bg-neon-rose/20',
  amber: 'border-neon-amber/40 bg-neon-amber/10 text-neon-amber hover:bg-neon-amber/20',
  violet: 'border-neon-violet/40 bg-neon-violet/10 text-neon-violet hover:bg-neon-violet/20',
}

export function ActionButton({ icon: Icon, tone = 'cyan', className = '', children, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-bold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 ${toneClasses[tone]} ${className}`}
      {...props}
    >
      {Icon && <Icon size={17} aria-hidden="true" />}
      {children}
    </button>
  )
}

export function PrimaryButton({ icon: Icon, className = '', children, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-neon-cyan to-emerald-400 px-5 py-3 text-sm font-extrabold text-ink-950 shadow-glow transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
      {...props}
    >
      {Icon && <Icon size={18} aria-hidden="true" />}
      {children}
    </button>
  )
}

export function GhostButton({ icon: Icon, className = '', children, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-ink-800/50 px-3.5 py-2 text-sm font-bold text-slate-300 transition hover:border-slate-600 hover:bg-ink-700/60 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
      {...props}
    >
      {Icon && <Icon size={17} aria-hidden="true" />}
      {children}
    </button>
  )
}

export function Chip({
  children,
  tone = 'slate',
  className = '',
}: {
  children: ReactNode
  tone?: 'slate' | 'cyan' | 'emerald' | 'amber' | 'rose' | 'violet'
  className?: string
}) {
  const tones: Record<string, string> = {
    slate: 'border-slate-700 bg-slate-800/50 text-slate-300',
    cyan: 'border-neon-cyan/40 bg-neon-cyan/10 text-neon-cyan',
    emerald: 'border-neon-emerald/40 bg-neon-emerald/10 text-neon-emerald',
    amber: 'border-neon-amber/40 bg-neon-amber/10 text-neon-amber',
    rose: 'border-neon-rose/40 bg-neon-rose/10 text-neon-rose',
    violet: 'border-neon-violet/40 bg-neon-violet/10 text-neon-violet',
  }
  return <span className={`chip ${tones[tone]} ${className}`}>{children}</span>
}

export function ScorePill({ score, label = 'pontos' }: { score: number; label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-xl border border-neon-amber/30 bg-neon-amber/10 px-3 py-1.5 text-sm font-extrabold text-neon-amber">
      <Trophy size={16} aria-hidden="true" />
      {score.toLocaleString('pt-BR')} <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">{label}</span>
    </span>
  )
}

export function Progress({ value, max, label }: { value: number; max: number; label?: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0
  return (
    <div>
      {label && (
        <div className="mb-1 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500">
          <span>{label}</span>
          <span>{pct}%</span>
        </div>
      )}
      <div className="h-2 overflow-hidden rounded-full bg-slate-800" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label ?? 'Progresso'}>
        <div className="h-full rounded-full bg-gradient-to-r from-neon-cyan to-neon-emerald transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export function Feedback({
  kind,
  title,
  children,
  className = '',
}: {
  kind: 'success' | 'warning' | 'error' | 'info' | 'hint'
  title?: string
  children: ReactNode
  className?: string
}) {
  const config = {
    success: { icon: CheckCircle2, classes: 'border-neon-emerald/40 bg-neon-emerald/10 text-neon-emerald' },
    warning: { icon: AlertTriangle, classes: 'border-neon-amber/40 bg-neon-amber/10 text-neon-amber' },
    error: { icon: AlertTriangle, classes: 'border-neon-rose/40 bg-neon-rose/10 text-neon-rose' },
    info: { icon: Info, classes: 'border-neon-cyan/40 bg-neon-cyan/10 text-neon-cyan' },
    hint: { icon: Lightbulb, classes: 'border-neon-violet/40 bg-neon-violet/10 text-neon-violet' },
  }[kind]
  const Icon = config.icon
  return (
    <div className={`flex gap-2.5 rounded-xl border px-3 py-2.5 text-sm leading-relaxed ${config.classes} ${className}`} role="status">
      <Icon size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div>
        {title && <p className="font-extrabold">{title}</p>}
        <div className={title ? 'mt-0.5 opacity-90' : ''}>{children}</div>
      </div>
    </div>
  )
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  wide = false,
}: {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
  wide?: boolean
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div
        className={`max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-slate-800 bg-ink-900 shadow-panel sm:rounded-3xl ${wide ? 'sm:max-w-4xl' : 'sm:max-w-xl'}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <header className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-slate-800 bg-ink-900/95 px-5 py-4 backdrop-blur">
          <div>
            <h2 id="modal-title" className="text-lg font-extrabold text-white">
              {title}
            </h2>
            {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-700 p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white" aria-label="Fechar">
            <X size={18} />
          </button>
        </header>
        <div className="px-5 py-4">{children}</div>
        {footer && <footer className="sticky bottom-0 border-t border-slate-800 bg-ink-900/95 px-5 py-3 backdrop-blur">{footer}</footer>}
      </div>
    </div>,
    document.body,
  )
}

export function Stat({ label, value, hint, tone = 'slate' }: { label: string; value: ReactNode; hint?: string; tone?: 'slate' | 'cyan' | 'emerald' | 'amber' | 'rose' | 'violet' }) {
  const tones: Record<string, string> = {
    slate: 'text-slate-200',
    cyan: 'text-neon-cyan',
    emerald: 'text-neon-emerald',
    amber: 'text-neon-amber',
    rose: 'text-neon-rose',
    violet: 'text-neon-violet',
  }
  return (
    <div className="surface-soft px-3 py-2.5">
      <p className="label">{label}</p>
      <p className={`mt-0.5 text-lg font-extrabold ${tones[tone]}`}>{value}</p>
      {hint && <p className="mt-0.5 text-[11px] text-slate-500">{hint}</p>}
    </div>
  )
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean
  onChange: (value: boolean) => void
  label: string
  description?: string
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-slate-800 bg-ink-800/40 px-3.5 py-3">
      <span>
        <span className="block text-sm font-bold text-slate-200">{label}</span>
        {description && <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">{description}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full border transition ${checked ? 'border-neon-emerald/60 bg-neon-emerald/30' : 'border-slate-600 bg-slate-700'}`}
      >
        <span className={`absolute top-0.5 h-4.5 w-4.5 rounded-full transition-all ${checked ? 'left-[22px] bg-neon-emerald' : 'left-0.5 bg-slate-300'}`} style={{ height: 18, width: 18 }} />
      </button>
    </label>
  )
}
