import { Award, CheckCircle2, Clock, Printer, RotateCcw, Trophy, UserRound, XCircle } from 'lucide-react'
import { CASES } from '../data/cases'
import { MAX_ASSEMBLY_SCORE } from '../data/hardware'
import { formatDuration, nextRank, percent, rankFor } from '../lib/scoring'
import { totalMaxScore, useGameStore } from '../store/useGameStore'
import { ActionButton, Chip, Feedback, Panel, PrimaryButton, Progress, Stat } from './ui'

const rankTone: Record<string, string> = {
  Estagiário: 'text-slate-300',
  'Técnico Júnior': 'text-neon-cyan',
  'Técnico Sênior': 'text-neon-emerald',
  Especialista: 'text-neon-amber',
}

export function ResultScreen() {
  const nome = useGameStore((state) => state.nome)
  const turma = useGameStore((state) => state.turma)
  const mode = useGameStore((state) => state.mode)
  const score = useGameStore((state) => state.score)
  const assemblyScore = useGameStore((state) => state.assemblyScore)
  const biosScore = useGameStore((state) => state.biosScore)
  const arenaScore = useGameStore((state) => state.arenaScore)
  const elapsed = useGameStore((state) => state.elapsed)
  const errors = useGameStore((state) => state.errors)
  const cases = useGameStore((state) => state.cases)
  const rankingPosition = useGameStore((state) => state.rankingPosition)
  const rankingPointsToTop10 = useGameStore((state) => state.rankingPointsToTop10)
  const isRecord = useGameStore((state) => state.isRecord)
  const previousBest = useGameStore((state) => state.previousBest)
  const bestScore = useGameStore((state) => state.bestScore)
  const bestTime = useGameStore((state) => state.bestTime)
  const reset = useGameStore((state) => state.reset)
  const setShowRanking = useGameStore((state) => state.setShowRanking)

  const max = totalMaxScore()
  const rank = rankFor(score)
  const upcoming = nextRank(score)
  const solved = CASES.filter((item) => cases[item.id].resolvido).length
  const hints = CASES.reduce((total, item) => total + cases[item.id].dicasUsadas, 0)
  const caseErrors = CASES.reduce((total, item) => total + cases[item.id].erros, 0)

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <section className="surface relative overflow-hidden p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-neon-cyan/10 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <Chip tone="emerald">Sessão concluída</Chip>
            <h2 className="mt-3 text-3xl font-black text-white sm:text-4xl">Relatório da bancada</h2>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
              <span className="flex items-center gap-1"><UserRound size={13} aria-hidden="true" />{nome || 'Visitante'}</span>
              {turma && <span>· {turma}</span>}
              <span className="flex items-center gap-1"><Clock size={13} aria-hidden="true" />{formatDuration(elapsed)}</span>
              <span>· {mode === 'professor' ? 'modo professor' : 'modo aluno'}</span>
            </p>
          </div>
          <div className="text-right">
            <p className="label">Pontuação final</p>
            <p className="font-mono text-4xl font-black text-neon-amber">{score.toLocaleString('pt-BR')}</p>
            <p className="text-[11px] text-slate-500">de {max.toLocaleString('pt-BR')} pontos possíveis · {percent(score, max)}%</p>
          </div>
        </div>

        <div className="relative mt-5 grid gap-2 sm:grid-cols-3">
          <div className="surface-soft flex items-center gap-3 px-3 py-2.5">
            <Award size={26} className={rankTone[rank.nome]} aria-hidden="true" />
            <div>
              <p className="label">Patente</p>
              <p className={`text-sm font-extrabold ${rankTone[rank.nome]}`}>{rank.nome}</p>
            </div>
          </div>
          <div className="surface-soft px-3 py-2.5">
            <p className="label">Casos resolvidos</p>
            <p className="text-sm font-extrabold text-slate-200">{solved} de {CASES.length}</p>
          </div>
          <div className="surface-soft px-3 py-2.5">
            <p className="label">Erros de montagem</p>
            <p className={`text-sm font-extrabold ${errors ? 'text-neon-rose' : 'text-neon-emerald'}`}>{errors}</p>
          </div>
        </div>
      </section>

      {mode === 'aluno' && (
        <div className="grid gap-3 sm:grid-cols-2">
          {isRecord ? (
            <Feedback kind="success" title="Novo recorde pessoal">
              {score.toLocaleString('pt-BR')} pontos é a sua melhor marca neste navegador.{' '}
              {previousBest > 0
                ? `Recorde anterior: ${previousBest.toLocaleString('pt-BR')} pontos.`
                : 'Esta é a primeira sessão registrada para este nome.'}
            </Feedback>
          ) : (
            <Feedback kind="info" title="Seu recorde">
              {bestScore.toLocaleString('pt-BR')} pontos{bestTime ? ` em ${formatDuration(bestTime)}` : ''}. Esta sessão somou {score.toLocaleString('pt-BR')} pontos.
            </Feedback>
          )}
          {rankingPosition > 0 && rankingPosition <= 10 ? (
            <Feedback kind="success" title={`${rankingPosition}º lugar no ranking local`}>
              Você está no Top 10 deste navegador. Abra o ranking para ver a lista completa.
            </Feedback>
          ) : (
            <Feedback kind="hint" title="Fora do Top 10">
              {rankingPointsToTop10 > 0
                ? `Faltam ${rankingPointsToTop10} ponto(s) para entrar no Top 10. Tente reduzir dicas e erros na oficina.`
                : 'Conclua outra sessão para tentar entrar no Top 10.'}
            </Feedback>
          )}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <Panel title="Pontuação por módulo" icon={Award} subtitle="A soma dos três módulos forma a pontuação final.">
          <div className="space-y-4 p-4">
            <Progress value={assemblyScore} max={MAX_ASSEMBLY_SCORE} label={`Montagem — ${assemblyScore.toLocaleString('pt-BR')} pts`} />
            <Progress value={biosScore} max={200} label={`POST e BIOS — ${biosScore} pts`} />
            <Progress value={arenaScore} max={CASES.length * 100} label={`Oficina de diagnóstico — ${arenaScore} pts`} />
            <div className="grid grid-cols-3 gap-2">
              <Stat label="Montagem" value={assemblyScore.toLocaleString('pt-BR')} tone="cyan" />
              <Stat label="BIOS" value={biosScore} tone="emerald" />
              <Stat label="Oficina" value={arenaScore} tone="violet" />
            </div>
            {upcoming && (
              <div className="rounded-xl border border-slate-800 bg-ink-950/40 px-3 py-2.5">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Próxima patente</p>
                <p className="mt-0.5 text-sm font-bold text-slate-200">{upcoming.nome}</p>
                <p className="text-[11px] text-slate-500">Faltam {Math.max(0, upcoming.min - score).toLocaleString('pt-BR')} pontos. {upcoming.descricao}</p>
              </div>
            )}
          </div>
        </Panel>

        <Panel title="Desempenho na oficina" icon={Trophy} subtitle="Detalhe por ordem de serviço.">
          <div className="overflow-x-auto p-3">
            <table className="w-full min-w-[380px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-[9px] font-extrabold uppercase tracking-wider text-slate-500">
                  <th className="px-1.5 py-2">#</th>
                  <th className="px-1.5 py-2">Caso</th>
                  <th className="px-1.5 py-2 text-right">Pontos</th>
                  <th className="px-1.5 py-2 text-right">Dicas</th>
                  <th className="px-1.5 py-2 text-right">Erros</th>
                </tr>
              </thead>
              <tbody>
                {CASES.map((item) => {
                  const current = cases[item.id]
                  return (
                    <tr key={item.id} className="border-b border-slate-800/60">
                      <td className="px-1.5 py-2 font-mono text-[10px] text-slate-500">{String(item.numero).padStart(2, '0')}</td>
                      <td className="px-1.5 py-2">
                        <span className="flex items-center gap-1.5 font-bold text-slate-300">
                          {current.resolvido ? <CheckCircle2 size={13} className="text-neon-emerald" aria-hidden="true" /> : <XCircle size={13} className="text-slate-600" aria-hidden="true" />}
                          {item.titulo}
                        </span>
                      </td>
                      <td className="px-1.5 py-2 text-right font-mono font-bold text-neon-amber">{current.pontos}</td>
                      <td className="px-1.5 py-2 text-right text-slate-500">{current.dicasUsadas}</td>
                      <td className="px-1.5 py-2 text-right text-slate-500">{current.erros}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <p className="mt-2 text-[10px] text-slate-500">
              Total de dicas usadas: {hints} · erros na oficina: {caseErrors} · melhor pontuação possível por caso: 100.
            </p>
          </div>
        </Panel>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 print:hidden">
        <PrimaryButton icon={RotateCcw} onClick={reset}>
          Jogar novamente
        </PrimaryButton>
        <ActionButton icon={Trophy} tone="amber" onClick={() => setShowRanking(true)}>
          Ver ranking Top 10
        </ActionButton>
        <ActionButton icon={Printer} tone="slate" onClick={() => window.print()}>
          Imprimir relatório
        </ActionButton>
      </div>

      <p className="text-center text-[11px] leading-relaxed text-slate-600">
        O relatório é gerado localmente no navegador. Nenhum dado é enviado a servidores.
      </p>
    </div>
  )
}
