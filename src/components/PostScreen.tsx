import { Cpu, HardDrive, MemoryStick, MonitorPlay, Power, RotateCcw, Terminal, Volume2 } from 'lucide-react'
import { PART_BY_ID } from '../data/hardware'
import { useGameStore } from '../store/useGameStore'
import { ActionButton, Chip, Feedback, Modal, PrimaryButton } from './ui'

const beepLabel: Record<string, string> = {
  none: 'Sem bipes',
  ok: '1 bipe curto',
  ram: '3 bipes curtos',
  gpu: '1 bipe longo + 2 curtos',
  cpu: '1 bipe longo',
}

export function PostScreen({ open, onClose, onBios }: { open: boolean; onClose: () => void; onBios: () => void }) {
  const installed = useGameStore((state) => state.installed)
  const postState = useGameStore((state) => state.postState)
  const postMessage = useGameStore((state) => state.postMessage)
  const postBeeps = useGameStore((state) => state.postBeeps)
  const postIssues = useGameStore((state) => state.postIssues)
  const powerOn = useGameStore((state) => state.powerOn)

  const cpu = installed.cpu ? PART_BY_ID[installed.cpu].nome : 'Não detectado'
  const ram = installed.ram1
    ? `${installed.ram2 ? '2 × ' : '1 × '}${PART_BY_ID[installed.ram1].nome}`
    : 'Não detectada'
  const storage = installed.m2
    ? PART_BY_ID[installed.m2].nome
    : installed.sata
      ? PART_BY_ID[installed.sata].nome
      : 'Nenhum dispositivo'
  const gpu = installed.pcie ? PART_BY_ID[installed.pcie].nome : 'Não detectada'

  const lines = [
    '[POST] Bancada TechLab — firmware de demonstração (AMI)',
    `CPU ........ ${cpu}`,
    `Memória .... ${ram}`,
    `Vídeo ...... ${gpu}`,
    `Storage .... ${storage}`,
    `Painel ..... ${installed.front ? 'POWER SW conectado' : 'POWER SW ausente'}`,
    `Bipes ...... ${beepLabel[postBeeps] ?? postBeeps}`,
  ]

  const blockers = postIssues.filter((issue) => issue.severity === 'block')
  const warnings = postIssues.filter((issue) => issue.severity === 'warning')

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Teste de bancada — POST"
      subtitle="Power On Self Test: o firmware verifica CPU, memória, vídeo e armazenamento antes de entregar o controle ao sistema."
      wide
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <Volume2 size={13} aria-hidden="true" />
            {beepLabel[postBeeps] ?? postBeeps}
          </span>
          <div className="flex flex-wrap gap-2">
            <ActionButton icon={RotateCcw} tone="slate" onClick={powerOn}>
              Repetir teste
            </ActionButton>
            {postState === 'ok' ? (
              <PrimaryButton icon={Power} onClick={onBios}>
                Entrar na BIOS/UEFI
              </PrimaryButton>
            ) : (
              <ActionButton icon={Terminal} tone="rose" onClick={onClose}>
                Voltar à bancada
              </ActionButton>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="scanline overflow-hidden rounded-2xl border border-slate-700 bg-black/80 p-4 font-mono text-xs leading-relaxed text-neon-emerald">
          <div className="mb-2 flex items-center gap-1.5 border-b border-slate-800 pb-2 text-[10px] uppercase tracking-wider text-slate-500">
            <span className="h-2 w-2 rounded-full bg-neon-rose" />
            <span className="h-2 w-2 rounded-full bg-neon-amber" />
            <span className="h-2 w-2 rounded-full bg-neon-emerald" />
            <span className="ml-2">console — POST</span>
          </div>
          {lines.map((line) => (
            <p key={line} className="whitespace-pre-wrap">
              <span className="text-slate-600">$</span> {line}
            </p>
          ))}
          <p className="mt-2 animate-pulse text-neon-cyan">
            {postState === 'ok' ? 'POST OK — pressione Del para configurar a BIOS.' : 'POST interrompido — verifique os itens abaixo.'}
          </p>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <div className="surface-soft flex items-center gap-2 px-3 py-2 text-xs">
            <Cpu size={15} className="text-neon-cyan" aria-hidden="true" />
            <span className="text-slate-400">CPU:</span> <span className="font-bold text-slate-200">{cpu}</span>
          </div>
          <div className="surface-soft flex items-center gap-2 px-3 py-2 text-xs">
            <MemoryStick size={15} className="text-neon-violet" aria-hidden="true" />
            <span className="text-slate-400">RAM:</span> <span className="font-bold text-slate-200">{ram}</span>
          </div>
          <div className="surface-soft flex items-center gap-2 px-3 py-2 text-xs">
            <MonitorPlay size={15} className="text-neon-emerald" aria-hidden="true" />
            <span className="text-slate-400">Vídeo:</span> <span className="font-bold text-slate-200">{gpu}</span>
          </div>
          <div className="surface-soft flex items-center gap-2 px-3 py-2 text-xs">
            <HardDrive size={15} className="text-neon-amber" aria-hidden="true" />
            <span className="text-slate-400">Storage:</span> <span className="font-bold text-slate-200">{storage}</span>
          </div>
        </div>

        {postState === 'failed' && (
          <Feedback kind="error" title="O POST não completou">
            {postMessage}
          </Feedback>
        )}

        {postState === 'ok' && (
          <Feedback kind="success" title="Hardware aprovado no POST">
            {postMessage}
          </Feedback>
        )}

        {blockers.length > 0 && (
          <div>
            <p className="label mb-1.5">Itens que impedem o boot</p>
            <ul className="space-y-1.5">
              {blockers.map((issue) => (
                <li key={issue.code} className="flex items-start gap-2 rounded-lg border border-neon-rose/25 bg-neon-rose/5 px-2.5 py-1.5 text-xs text-slate-300">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-neon-rose" aria-hidden="true" />
                  {issue.message}
                </li>
              ))}
            </ul>
          </div>
        )}

        {warnings.length > 0 && (
          <div>
            <p className="label mb-1.5">Avisos de boas práticas</p>
            <ul className="space-y-1.5">
              {warnings.map((issue) => (
                <li key={issue.code} className="flex items-start gap-2 rounded-lg border border-neon-amber/25 bg-neon-amber/5 px-2.5 py-1.5 text-xs text-slate-300">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-neon-amber" aria-hidden="true" />
                  {issue.message}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap gap-1.5">
          <Chip tone="cyan">1 bipe curto = POST OK</Chip>
          <Chip tone="rose">3 curtos = memória</Chip>
          <Chip tone="amber">1 longo + 2 curtos = vídeo</Chip>
        </div>
      </div>
    </Modal>
  )
}
