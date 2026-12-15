import { useEffect, useState } from 'react'
import { Clock3, GraduationCap, RotateCcw, Trophy, User, Volume2, VolumeX } from 'lucide-react'
import { audio } from '../lib/audio'
import { formatClock, rankFor } from '../lib/scoring'
import { useGameStore } from '../store/useGameStore'
import { Chip, ScorePill } from './ui'

export function Hud() {
  const nome = useGameStore((state) => state.nomeExibicao)
  const turma = useGameStore((state) => state.turma)
  const mode = useGameStore((state) => state.mode)
  const score = useGameStore((state) => state.score)
  const bestScore = useGameStore((state) => state.bestScore)
  const elapsed = useGameStore((state) => state.elapsed)
  const setShowRanking = useGameStore((state) => state.setShowRanking)
  const setShowTeacher = useGameStore((state) => state.setShowTeacher)
  const reset = useGameStore((state) => state.reset)
  const [muted, setMuted] = useState(audio.isMuted)

  useEffect(() => {
    audio.setMuted(muted)
  }, [muted])

  const rank = rankFor(score)

  return (
    <div className="surface mb-4 flex flex-wrap items-center gap-2 px-3 py-2.5 sm:gap-3 sm:px-4">
      <div className="flex min-w-0 items-center gap-2">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-neon-cyan/30 bg-neon-cyan/10 text-neon-cyan">
          <User size={17} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-extrabold text-white">{nome || 'Aluno'}</p>
          <p className="truncate text-[10px] font-bold uppercase tracking-wider text-slate-500">
            {turma || (mode === 'professor' ? 'Modo professor' : 'Turma não informada')}
          </p>
        </div>
      </div>

      <Chip tone="violet" className="hidden sm:inline-flex">
        <GraduationCap size={12} aria-hidden="true" />
        {rank.nome}
      </Chip>

      <div className="ml-auto flex flex-wrap items-center gap-2">
        <ScorePill score={score} />
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-ink-800/50 px-2.5 py-1.5 text-xs font-bold text-slate-300">
          <Trophy size={14} className="text-neon-amber" aria-hidden="true" />
          <span className="text-slate-500">Recorde</span>
          {bestScore.toLocaleString('pt-BR')}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-ink-800/50 px-2.5 py-1.5 text-xs font-bold text-slate-300">
          <Clock3 size={14} className="text-neon-cyan" aria-hidden="true" />
          {formatClock(elapsed)}
        </span>
        <button
          type="button"
          onClick={() => setMuted((value) => !value)}
          className="rounded-lg border border-slate-700 bg-ink-800/50 p-2 text-slate-300 transition hover:border-slate-600 hover:text-white"
          aria-label={muted ? 'Ativar som' : 'Silenciar som'}
          title={muted ? 'Ativar som' : 'Silenciar som'}
        >
          {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
        <button
          type="button"
          onClick={() => setShowRanking(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-neon-amber/40 bg-neon-amber/10 px-2.5 py-1.5 text-xs font-bold text-neon-amber transition hover:bg-neon-amber/20"
        >
          <Trophy size={14} aria-hidden="true" />
          <span className="hidden sm:inline">Top 10</span>
        </button>
        <button
          type="button"
          onClick={() => setShowTeacher(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-ink-800/50 px-2.5 py-1.5 text-xs font-bold text-slate-300 transition hover:border-slate-600 hover:text-white"
        >
          <GraduationCap size={14} aria-hidden="true" />
          <span className="hidden md:inline">Professor</span>
        </button>
        <button
          type="button"
          onClick={() => {
            if (window.confirm('Reiniciar o desafio? O progresso atual será perdido.')) reset()
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-neon-rose/40 bg-neon-rose/10 px-2.5 py-1.5 text-xs font-bold text-neon-rose transition hover:bg-neon-rose/20"
          aria-label="Reiniciar desafio"
          title="Reiniciar desafio"
        >
          <RotateCcw size={14} aria-hidden="true" />
          <span className="hidden sm:inline">Reiniciar</span>
        </button>
      </div>
    </div>
  )
}
