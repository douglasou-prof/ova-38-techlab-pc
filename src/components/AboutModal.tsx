import { BookOpen, GraduationCap, LockKeyhole, MonitorSmartphone, Sparkles } from 'lucide-react'
import { ovaConfig } from '../ova.config'
import { Chip, Modal } from './ui'

export function AboutModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={ovaConfig.titulo}
      subtitle={`OVA ${String(ovaConfig.numero).padStart(2, '0')} · ${ovaConfig.dificuldade} · ${ovaConfig.tempo}`}
      wide
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>{ovaConfig.autor.instituicao} · {ovaConfig.autor.campus}</span>
          <span>Versão 1.0 · {ovaConfig.ano}</span>
        </div>
      }
    >
      <div className="space-y-5 text-sm leading-relaxed text-slate-300">
        <p>{ovaConfig.descricao}</p>

        <div className="flex flex-wrap gap-1.5">
          <Chip tone="cyan">Montagem</Chip>
          <Chip tone="emerald">POST/BIOS</Chip>
          <Chip tone="violet">Diagnóstico</Chip>
          <Chip tone="amber">Gamificação</Chip>
          <Chip>100% no navegador</Chip>
        </div>

        <section>
          <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-neon-cyan">
            <Sparkles size={14} aria-hidden="true" />
            Objetivos de aprendizagem
          </h3>
          <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
            {ovaConfig.objetivos.map((objetivo) => (
              <li key={objetivo} className="flex gap-2 text-xs">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-neon-emerald" aria-hidden="true" />
                {objetivo}
              </li>
            ))}
          </ul>
        </section>

        <section className="grid gap-3 sm:grid-cols-2">
          <div className="surface-soft p-3">
            <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-neon-emerald">
              <BookOpen size={14} aria-hidden="true" />
              Para o professor
            </h3>
            <p className="mt-1.5 text-xs text-slate-400">
              Use a bancada para diagnosticar o que a turma já domina. Peça que os alunos justifiquem a ordem de montagem e, na oficina,
              que expliquem qual evidência descarta cada hipótese antes de escolher a ação. O modo professor não grava ranking.
            </p>
          </div>
          <div className="surface-soft p-3">
            <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-neon-cyan">
              <MonitorSmartphone size={14} aria-hidden="true" />
              Para o aluno
            </h3>
            <p className="mt-1.5 text-xs text-slate-400">
              Monte o PC, ligue e configure a BIOS. Depois atenda as dez ordens de serviço: inspecione, use as dicas com moderação e
              escolha a ação corretiva. Se travar na montagem, use “Preciso de ajuda”: a dica custa 20 pontos e a resolução assistida
              custa 50, sem render os pontos da etapa. Cada caso explica o porquê do resultado.
            </p>
          </div>
        </section>

        <section className="surface-soft p-3">
          <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-neon-amber">
            <LockKeyhole size={14} aria-hidden="true" />
            Privacidade e ranking
          </h3>
          <p className="mt-1.5 text-xs text-slate-400">
            O ranking fica no <code className="rounded bg-ink-950 px-1 py-0.5 font-mono text-[11px]">localStorage</code> deste navegador.
            Nenhum nome, turma ou resultado é enviado a servidores. O nome completo é usado apenas para identificar o recorde local; o
            ranking exibe o primeiro nome com a inicial do sobrenome. Em laboratório compartilhado, o professor pode limpar o ranking no
            painel de gestão.
          </p>
        </section>

        <section>
          <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-slate-400">
            <GraduationCap size={14} aria-hidden="true" />
            Autoria e licença
          </h3>
          <p className="mt-1.5 text-xs text-slate-400">
            {ovaConfig.autor.nome} — {ovaConfig.autor.cargo}, {ovaConfig.autor.instituicao}, {ovaConfig.autor.campus}. Produção
            didático-tecnológica individual, {ovaConfig.ano}. Conteúdo sob {ovaConfig.licencaConteudo}; código sob licença{' '}
            {ovaConfig.licencaCodigo}. O texto, as ilustrações e os casos foram produzidos para este OVA.
          </p>
        </section>

        <section className="rounded-xl border border-slate-800 bg-ink-950/60 p-3">
          <p className="label">Tecnologias</p>
          <p className="mt-1 text-xs text-slate-400">
            React 19, TypeScript, Vite, Tailwind CSS, Zustand, Lucide e Three.js (vista 3D carregada sob demanda). Web Audio API para os
            bipes e sons da bancada. Sem backend, sem banco de dados e sem rastreamento.
          </p>
        </section>
      </div>
    </Modal>
  )
}
