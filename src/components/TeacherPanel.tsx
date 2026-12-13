import { Download, GraduationCap, Printer, Trash2 } from 'lucide-react'
import { CASES } from '../data/cases'
import { MAX_ASSEMBLY_SCORE } from '../data/hardware'
import { exportRanking } from '../lib/ranking'
import { formatDuration, percent, rankFor } from '../lib/scoring'
import { useGameStore } from '../store/useGameStore'
import { ActionButton, Chip, Feedback, Modal, Stat } from './ui'

export function TeacherPanel() {
  const open = useGameStore((state) => state.showTeacher)
  const setOpen = useGameStore((state) => state.setShowTeacher)
  const nome = useGameStore((state) => state.nome)
  const turma = useGameStore((state) => state.turma)
  const mode = useGameStore((state) => state.mode)
  const phase = useGameStore((state) => state.phase)
  const score = useGameStore((state) => state.score)
  const assemblyScore = useGameStore((state) => state.assemblyScore)
  const biosScore = useGameStore((state) => state.biosScore)
  const arenaScore = useGameStore((state) => state.arenaScore)
  const elapsed = useGameStore((state) => state.elapsed)
  const errors = useGameStore((state) => state.errors)
  const cases = useGameStore((state) => state.cases)
  const ranking = useGameStore((state) => state.ranking)
  const clearRanking = useGameStore((state) => state.clearRanking)

  const solved = CASES.filter((item) => cases[item.id].resolvido).length
  const rank = rankFor(score)
  const max = MAX_ASSEMBLY_SCORE + 200 + CASES.length * 100

  const download = () => {
    const blob = new Blob([exportRanking()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'ranking-techlab-38.json'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const confirmClear = () => {
    if (window.confirm('Apagar o ranking deste navegador? Exporte antes se precisar guardar os resultados.')) {
      clearRanking()
    }
  }

  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      title="Painel do professor"
      subtitle="Relatório da sessão, sugestão de condução em sala e gestão do ranking local"
      wide
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-slate-500">Dados apenas neste navegador · LGPD: não há envio automático.</span>
          <div className="flex flex-wrap gap-2">
            <ActionButton icon={Download} tone="slate" onClick={download} disabled={ranking.length === 0}>
              Exportar ranking
            </ActionButton>
            <ActionButton icon={Trash2} tone="rose" onClick={confirmClear} disabled={ranking.length === 0}>
              Limpar ranking
            </ActionButton>
            <ActionButton icon={Printer} tone="cyan" onClick={() => window.print()}>
              Imprimir
            </ActionButton>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="Aluno" value={nome || '—'} hint={turma || 'turma não informada'} />
          <Stat label="Fase atual" value={phase === 'home' ? 'início' : phase} tone="cyan" />
          <Stat label="Pontuação" value={score.toLocaleString('pt-BR')} hint={`de ${max.toLocaleString('pt-BR')}`} tone="amber" />
          <Stat label="Tempo" value={formatDuration(elapsed)} hint={`${percent(score, max)}% do máximo`} />
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          <Stat label="Montagem" value={assemblyScore.toLocaleString('pt-BR')} tone="cyan" />
          <Stat label="POST e BIOS" value={biosScore} tone="emerald" />
          <Stat label="Oficina" value={`${arenaScore} · ${solved}/${CASES.length}`} tone="violet" />
        </div>

        <Feedback kind="info" title={`Patente atual: ${rank.nome}${mode === 'professor' ? ' · sessão de demonstração' : ''}`}>
          {rank.descricao} Erros de montagem nesta sessão: {errors}.
        </Feedback>

        <section>
          <h3 className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-300">
            <GraduationCap size={14} className="text-neon-emerald" aria-hidden="true" />
            Sugestão de condução em sala
          </h3>
          <ol className="space-y-2 text-xs leading-relaxed text-slate-400">
            <li className="rounded-lg border border-slate-800 bg-ink-950/40 px-2.5 py-2">
              <strong className="text-slate-200">1. Demonstração coletiva (10 min).</strong> Projete a montagem, leia a compatibilidade em voz alta e mostre um erro proposital de soquete ou de memória. Pergunte à turma por que o encaixe foi recusado.
            </li>
            <li className="rounded-lg border border-slate-800 bg-ink-950/40 px-2.5 py-2">
              <strong className="text-slate-200">2. Prática individual (20 a 25 min).</strong> Cada estudante monta, liga e configura a BIOS. Peça que anotem a ordem de boot e o motivo do XMP antes de salvar.
            </li>
            <li className="rounded-lg border border-slate-800 bg-ink-950/40 px-2.5 py-2">
              <strong className="text-slate-200">3. Oficina em duplas (15 min).</strong> Um estudante lê o relato e o outro diagnostica. A dupla só pode trocar de papel depois de justificar a causa provável.
            </li>
            <li className="rounded-lg border border-slate-800 bg-ink-950/40 px-2.5 py-2">
              <strong className="text-slate-200">4. Fechamento (5 min).</strong> Compare o relatório impresso de dois estudantes e discuta quais inspeções evitaram trocas desnecessárias.
            </li>
          </ol>
        </section>

        <section>
          <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-300">Critérios observáveis</h3>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-[9px] font-extrabold uppercase tracking-wider text-slate-500">
                  <th className="px-2 py-2">Critério</th>
                  <th className="px-2 py-2">O que observar</th>
                  <th className="px-2 py-2 text-right">Evidência no OVA</th>
                </tr>
              </thead>
              <tbody className="text-slate-400">
                <tr className="border-b border-slate-800/60">
                  <td className="px-2 py-2 font-bold text-slate-200">Compatibilidade</td>
                  <td className="px-2 py-2">Escolhe CPU, memória e fonte coerentes com a placa.</td>
                  <td className="px-2 py-2 text-right text-slate-500">erros de encaixe</td>
                </tr>
                <tr className="border-b border-slate-800/60">
                  <td className="px-2 py-2 font-bold text-slate-200">Procedimento</td>
                  <td className="px-2 py-2">Segue a ordem lógica e usa pulseira e pasta térmica.</td>
                  <td className="px-2 py-2 text-right text-slate-500">pontos de montagem</td>
                </tr>
                <tr className="border-b border-slate-800/60">
                  <td className="px-2 py-2 font-bold text-slate-200">Leitura de POST/BIOS</td>
                  <td className="px-2 py-2">Interpreta bipes e configura boot, XMP e Secure Boot.</td>
                  <td className="px-2 py-2 text-right text-slate-500">pontos da BIOS</td>
                </tr>
                <tr>
                  <td className="px-2 py-2 font-bold text-slate-200">Diagnóstico</td>
                  <td className="px-2 py-2">Inspeciona antes de trocar peças e justifica a causa.</td>
                  <td className="px-2 py-2 text-right text-slate-500">casos e dicas</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <div className="flex flex-wrap gap-1.5">
          <Chip tone="cyan">Ranking local</Chip>
          <Chip tone="emerald">Sem backend</Chip>
          <Chip tone="amber">{ranking.length} participante(s) no ranking</Chip>
        </div>
      </div>
    </Modal>
  )
}
