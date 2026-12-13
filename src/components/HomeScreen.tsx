import { useMemo, useState } from 'react'
import {
  ArrowRight,
  Award,
  Cpu,
  GraduationCap,
  HardDrive,
  Lightbulb,
  MonitorCog,
  Play,
  ShieldCheck,
  Stethoscope,
  Trophy,
  User,
  Users,
  Wrench,
} from 'lucide-react'
import { ovaConfig } from '../ova.config'
import { bestOf } from '../lib/ranking'
import { totalMaxScore, useGameStore } from '../store/useGameStore'
import { ActionButton, Chip, Feedback, PrimaryButton, ScorePill } from './ui'

const modules = [
  {
    icon: Cpu,
    title: 'Módulo A — Bancada de montagem',
    text: 'Escolha as peças, confira soquete, geração de memória e potência, monte na ordem lógica e ligue o PC.',
    tone: 'text-neon-cyan',
  },
  {
    icon: MonitorCog,
    title: 'Módulo B — POST e BIOS',
    text: 'Interprete os bipes, complete o POST e configure ordem de boot, XMP/EXPO, Secure Boot e curva da ventoinha.',
    tone: 'text-neon-emerald',
  },
  {
    icon: Stethoscope,
    title: 'Módulo C — Oficina de diagnóstico',
    text: 'Dez ordens de serviço com inspeção, três níveis de dica, animação do reparo e explicação técnica do resultado.',
    tone: 'text-neon-violet',
  },
]

export function HomeScreen() {
  const startSession = useGameStore((state) => state.startSession)
  const setShowRanking = useGameStore((state) => state.setShowRanking)
  const [nome, setNome] = useState('')
  const [turma, setTurma] = useState('')
  const [mode, setMode] = useState<'aluno' | 'professor'>('aluno')
  const [error, setError] = useState('')

  const record = useMemo(() => (nome.trim() ? bestOf(nome) : null), [nome])

  const start = () => {
    if (nome.trim().length < 3) {
      setError('Informe o nome completo para começar.')
      return
    }
    setError('')
    startSession({ nome, turma, mode })
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-5 lg:grid-cols-[1.15fr_0.85fr]">
      <section className="surface relative overflow-hidden p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-neon-cyan/10 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <Chip tone="cyan">OVA {String(ovaConfig.numero).padStart(2, '0')}</Chip>
            <Chip tone="emerald">{ovaConfig.dificuldade}</Chip>
            <Chip tone="amber">{ovaConfig.tempo}</Chip>
          </div>

          <h2 className="mt-4 text-3xl font-black leading-tight text-white sm:text-4xl">
            Monte, ligue e <span className="bg-gradient-to-r from-neon-cyan to-neon-emerald bg-clip-text text-transparent">diagnostique</span> o PC.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-400">{ovaConfig.subtitulo}</p>

          <div className="mt-6 space-y-3">
            <label className="block">
              <span className="label flex items-center gap-1.5">
                <User size={13} aria-hidden="true" />
                Nome completo do aluno
              </span>
              <input
                value={nome}
                onChange={(event) => setNome(event.target.value)}
                onKeyDown={(event) => event.key === 'Enter' && start()}
                placeholder="Ex.: Ana Beatriz Souza"
                autoComplete="name"
                className="mt-1 w-full rounded-xl border border-slate-700 bg-ink-950/70 px-3.5 py-3 text-sm text-white placeholder:text-slate-600 focus:border-neon-cyan focus:outline-none"
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="label flex items-center gap-1.5">
                  <Users size={13} aria-hidden="true" />
                  Turma (opcional)
                </span>
                <input
                  value={turma}
                  onChange={(event) => setTurma(event.target.value)}
                  placeholder="Ex.: 2º ano — Técnico em Informática"
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-ink-950/70 px-3.5 py-3 text-sm text-white placeholder:text-slate-600 focus:border-neon-cyan focus:outline-none"
                />
              </label>

              <div>
                <span className="label">Modo de uso</span>
                <div className="mt-1 grid grid-cols-2 gap-2" role="group" aria-label="Modo de uso">
                  <button
                    type="button"
                    onClick={() => setMode('aluno')}
                    aria-pressed={mode === 'aluno'}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${mode === 'aluno' ? 'border-neon-cyan/60 bg-neon-cyan/15 text-neon-cyan' : 'border-slate-700 bg-ink-950/60 text-slate-400 hover:border-slate-600'}`}
                  >
                    <User size={15} className="mx-auto mb-1" aria-hidden="true" />
                    Aluno
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('professor')}
                    aria-pressed={mode === 'professor'}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${mode === 'professor' ? 'border-neon-emerald/60 bg-neon-emerald/15 text-neon-emerald' : 'border-slate-700 bg-ink-950/60 text-slate-400 hover:border-slate-600'}`}
                  >
                    <GraduationCap size={15} className="mx-auto mb-1" aria-hidden="true" />
                    Professor
                  </button>
                </div>
              </div>
            </div>

            {error && <Feedback kind="error">{error}</Feedback>}

            {record && mode === 'aluno' && (
              <Feedback kind="info" title={`Recorde de ${record.nomeExibicao}`}>
                Melhor pontuação: <strong>{record.melhorPontuacao.toLocaleString('pt-BR')}</strong> pontos em{' '}
                {Math.round(record.menorTempoSegundos / 60)} min · {record.tentativas} tentativa(s).
              </Feedback>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <PrimaryButton icon={Play} onClick={start}>
                Iniciar a bancada
              </PrimaryButton>
              <ActionButton icon={Trophy} tone="amber" onClick={() => setShowRanking(true)}>
                Ranking Top 10
              </ActionButton>
            </div>

            <p className="text-[11px] leading-relaxed text-slate-500">
              {mode === 'professor'
                ? 'No modo professor, a sessão não entra no ranking. Use-o para projetar a atividade e conduzir a turma.'
                : 'O ranking é local a este navegador. O nome completo identifica seu recorde; a lista mostra o primeiro nome com a inicial do sobrenome.'}
            </p>
          </div>
        </div>
      </section>

      <aside className="space-y-4">
        <section className="surface p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-slate-300">
              <Award size={15} className="text-neon-amber" aria-hidden="true" />
              Como funciona
            </h3>
            <ScorePill score={totalMaxScore()} label="pontos possíveis" />
          </div>
          <ol className="mt-3 space-y-3">
            {modules.map((module, index) => {
              const Icon = module.icon
              return (
                <li key={module.title} className="flex gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-slate-700 bg-ink-950/70 text-xs font-black text-slate-400">
                    {index + 1}
                  </span>
                  <div>
                    <p className={`flex items-center gap-1.5 text-sm font-extrabold ${module.tone}`}>
                      <Icon size={15} aria-hidden="true" />
                      {module.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{module.text}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </section>

        <section className="surface p-4">
          <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-slate-300">
            <Lightbulb size={15} className="text-neon-violet" aria-hidden="true" />
            Dicas de bancada
          </h3>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-400">
            <li className="flex gap-2"><ShieldCheck size={14} className="mt-0.5 shrink-0 text-neon-emerald" aria-hidden="true" /> Coloque a pulseira antiestática antes de tocar nas peças.</li>
            <li className="flex gap-2"><Wrench size={14} className="mt-0.5 shrink-0 text-neon-amber" aria-hidden="true" /> Use a chave Phillips para fixar fonte e placa de vídeo.</li>
            <li className="flex gap-2"><HardDrive size={14} className="mt-0.5 shrink-0 text-neon-cyan" aria-hidden="true" /> Confira o cabo de dados do SSD antes de culpar o sistema.</li>
            <li className="flex gap-2"><ArrowRight size={14} className="mt-0.5 shrink-0 text-neon-violet" aria-hidden="true" /> Na oficina, inspecione antes de trocar peças.</li>
          </ul>
        </section>
      </aside>
    </div>
  )
}
