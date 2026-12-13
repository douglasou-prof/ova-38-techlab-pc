import { useState, type ReactNode } from 'react'
import { BookOpen, CircuitBoard, Github } from 'lucide-react'
import { ovaConfig } from '../ova.config'
import { AboutModal } from './AboutModal'
import { Footer } from './Footer'

export function Layout({ children }: { children: ReactNode }) {
  const [aboutOpen, setAboutOpen] = useState(false)

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-ink-950/85 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-3 py-2.5 sm:px-6">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-neon-cyan/40 bg-neon-cyan/10 text-xs font-black text-neon-cyan shadow-glow" aria-hidden="true">
            {String(ovaConfig.numero).padStart(2, '0')}
          </div>

          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-neon-cyan">
              <CircuitBoard size={12} aria-hidden="true" />
              <span className="truncate">{ovaConfig.disciplina}</span>
            </p>
            <h1 className="truncate text-sm font-extrabold leading-tight text-white sm:text-base">
              {ovaConfig.tituloCurto}
            </h1>
          </div>

          <a
            href={ovaConfig.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-2 rounded-xl border border-slate-700 bg-ink-800/60 px-3 py-2 text-xs font-bold text-slate-300 transition hover:border-slate-600 hover:text-white sm:inline-flex"
          >
            <Github size={16} aria-hidden="true" />
            Repositório
          </a>

          <button
            type="button"
            onClick={() => setAboutOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-ink-800/60 px-3 py-2 text-xs font-bold text-slate-300 transition hover:border-slate-600 hover:text-white"
          >
            <BookOpen size={16} aria-hidden="true" />
            <span className="hidden sm:inline">Sobre o OVA</span>
            <span className="sr-only sm:hidden">Sobre o objeto de aprendizagem</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-4 sm:px-6 sm:py-6">{children}</main>

      <Footer onOpenAbout={() => setAboutOpen(true)} />
      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </div>
  )
}
