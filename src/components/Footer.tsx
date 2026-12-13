import { BookOpen, Github, GraduationCap } from 'lucide-react'
import { ovaConfig } from '../ova.config'

export function Footer({ onOpenAbout }: { onOpenAbout: () => void }) {
  return (
    <footer className="mt-8 border-t border-slate-800/80 bg-ink-950/70">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-3 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-start gap-2">
          <GraduationCap size={16} className="mt-0.5 shrink-0 text-neon-cyan" aria-hidden="true" />
          <p>
            <span className="font-bold text-slate-300">{ovaConfig.autor.nome}</span> — {ovaConfig.autor.cargo}
            <br />
            {ovaConfig.autor.instituicao} · {ovaConfig.autor.campus} · {ovaConfig.ano}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={onOpenAbout} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 px-2.5 py-1.5 font-bold transition hover:border-slate-700 hover:text-slate-300">
            <BookOpen size={14} aria-hidden="true" />
            Sobre
          </button>
          <a href={ovaConfig.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 px-2.5 py-1.5 font-bold transition hover:border-slate-700 hover:text-slate-300">
            <Github size={14} aria-hidden="true" />
            Código
          </a>
          <span className="rounded-lg border border-slate-800 px-2.5 py-1.5">Conteúdo CC BY-NC-SA 4.0</span>
          <span className="rounded-lg border border-slate-800 px-2.5 py-1.5">Código MIT</span>
        </div>
      </div>
    </footer>
  )
}
