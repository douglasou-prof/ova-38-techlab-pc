import { useMemo, useRef, useState } from 'react'
import { Download, LockKeyhole, Trash2, Trophy, Upload, UserRound } from 'lucide-react'
import { exportRanking, top10 } from '../lib/ranking'
import { formatDuration, normalizeName } from '../lib/scoring'
import { useGameStore } from '../store/useGameStore'
import { ActionButton, Chip, Feedback, Modal } from './ui'

export function RankingModal() {
  const open = useGameStore((state) => state.showRanking)
  const setOpen = useGameStore((state) => state.setShowRanking)
  const ranking = useGameStore((state) => state.ranking)
  const nome = useGameStore((state) => state.nome)
  const mode = useGameStore((state) => state.mode)
  const clearRanking = useGameStore((state) => state.clearRanking)
  const importRanking = useGameStore((state) => state.importRanking)
  const [message, setMessage] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const id = normalizeName(nome)
  const top = useMemo(() => top10(ranking), [ranking])
  const position = useMemo(() => ranking.findIndex((entry) => entry.id === id) + 1, [ranking, id])
  const current = ranking.find((entry) => entry.id === id)
  const tenth = top[9]
  const pointsToTop10 = position > 10 && tenth && current ? Math.max(1, tenth.melhorPontuacao - current.melhorPontuacao + 1) : 0

  const download = () => {
    const blob = new Blob([exportRanking()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'ranking-techlab-38.json'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const upload = async (file: File | undefined) => {
    if (!file) return
    const text = await file.text()
    const result = importRanking(text)
    setMessage({ kind: result.ok ? 'success' : 'error', text: result.message })
    if (fileRef.current) fileRef.current.value = ''
  }

  const confirmClear = () => {
    if (window.confirm('Apagar o ranking deste navegador? Esta ação não pode ser desfeita.')) {
      clearRanking()
      setMessage({ kind: 'success', text: 'Ranking apagado deste navegador.' })
    }
  }

  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      title="Ranking Top 10"
      subtitle="Melhor pontuação por aluno · desempate pelo menor tempo · ranking local a este navegador"
      wide
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <LockKeyhole size={13} aria-hidden="true" />
            Nenhum dado sai deste navegador.
          </p>
          <div className="flex flex-wrap gap-2">
            <ActionButton icon={Download} tone="slate" onClick={download} disabled={ranking.length === 0}>
              Exportar
            </ActionButton>
            <ActionButton icon={Upload} tone="slate" onClick={() => fileRef.current?.click()}>
              Importar
            </ActionButton>
            <ActionButton icon={Trash2} tone="rose" onClick={confirmClear} disabled={ranking.length === 0}>
              Limpar
            </ActionButton>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(event) => void upload(event.target.files?.[0])} />
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {message && <Feedback kind={message.kind}>{message.text}</Feedback>}

        {top.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 px-5 py-10 text-center">
            <Trophy size={30} className="mx-auto text-slate-600" aria-hidden="true" />
            <p className="mt-2 text-sm font-bold text-slate-300">Ainda não há recordes neste navegador.</p>
            <p className="mt-1 text-xs text-slate-500">Conclua uma sessão no modo aluno para entrar no Top 10.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  <th className="px-2 py-2">#</th>
                  <th className="px-2 py-2">Aluno</th>
                  <th className="px-2 py-2">Turma</th>
                  <th className="px-2 py-2 text-right">Pontos</th>
                  <th className="px-2 py-2 text-right">Tempo</th>
                  <th className="px-2 py-2 text-right">Tentativas</th>
                </tr>
              </thead>
              <tbody>
                {top.map((entry, index) => {
                  const isCurrent = entry.id === id
                  return (
                    <tr key={entry.id} className={`border-b border-slate-800/60 ${isCurrent ? 'bg-neon-cyan/10' : ''}`}>
                      <td className="px-2 py-2.5 font-mono text-xs text-slate-500">{String(index + 1).padStart(2, '0')}</td>
                      <td className="px-2 py-2.5">
                        <span className="flex items-center gap-1.5 font-bold text-slate-200">
                          {isCurrent && <UserRound size={13} className="text-neon-cyan" aria-hidden="true" />}
                          {entry.nomeExibicao}
                        </span>
                      </td>
                      <td className="px-2 py-2.5 text-xs text-slate-500">{entry.turma || '—'}</td>
                      <td className="px-2 py-2.5 text-right font-mono font-bold text-neon-amber">{entry.melhorPontuacao.toLocaleString('pt-BR')}</td>
                      <td className="px-2 py-2.5 text-right text-xs text-slate-400">{formatDuration(entry.menorTempoSegundos)}</td>
                      <td className="px-2 py-2.5 text-right text-xs text-slate-500">{entry.tentativas}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {position > 10 && current && (
          <>
            <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-600">
              <span className="h-px flex-1 bg-slate-800" />
              sua posição
              <span className="h-px flex-1 bg-slate-800" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neon-cyan/30 bg-neon-cyan/10 px-3 py-2.5 text-sm">
              <span className="flex items-center gap-2 font-bold text-neon-cyan">
                <UserRound size={15} aria-hidden="true" />
                {position}º — {current.nomeExibicao}
              </span>
              <span className="font-mono font-bold text-slate-200">{current.melhorPontuacao.toLocaleString('pt-BR')} pts</span>
              <Chip tone="amber">Faltam {pointsToTop10} ponto(s) para o Top 10</Chip>
            </div>
          </>
        )}

        {mode === 'aluno' && current && position > 0 && position <= 10 && (
          <Feedback kind="success" title="Você está no Top 10">
            {current.nomeExibicao} ocupa a {position}ª posição com {current.melhorPontuacao.toLocaleString('pt-BR')} pontos.
          </Feedback>
        )}

        <p className="text-[11px] leading-relaxed text-slate-500">
          Regra do ranking: cada aluno ocupa uma linha, identificada pelo nome normalizado. Uma nova sessão só substitui o recorde se a
          pontuação for maior; em caso de empate, vale o menor tempo. Tentativas abaixo do recorde apenas incrementam o contador.
        </p>
      </div>
    </Modal>
  )
}
