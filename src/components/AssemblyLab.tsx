import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import {
  Box,
  CheckCircle2,
  Circle,
  Cpu,
  Gauge,
  HelpCircle,
  Lightbulb,
  ListChecks,
  Play,
  Power,
  ScrollText,
  Sparkles,
  Wand2,
  Wrench,
  X,
} from 'lucide-react'
import { ASSEMBLY_STEPS, STEP_BY_ID, type SlotId } from '../data/hardware'
import { nextRecommendedStep, type PlacementResult } from '../lib/compatibility'
import { ASSEMBLY_HELP_COSTS, useGameStore, type AssemblyHelpKind } from '../store/useGameStore'
import { BenchSvg } from './BenchSvg'
import { Inventory } from './Inventory'
import { PostScreen } from './PostScreen'
import { ActionButton, Chip, Feedback, Modal, Panel, PrimaryButton, Progress, Stat } from './ui'

const ThreeDPC = lazy(() => import('./ThreeDPC'))

type Tab = 'pecas' | 'etapas' | 'registro'

export function AssemblyLab() {
  const installed = useGameStore((state) => state.installed)
  const selectedPart = useGameStore((state) => state.selectedPart)
  const selectedTool = useGameStore((state) => state.selectedTool)
  const usedParts = useGameStore((state) => state.usedParts)
  const tools = useGameStore((state) => state.tools)
  const doneSteps = useGameStore((state) => state.doneSteps)
  const log = useGameStore((state) => state.log)
  const multiplier = useGameStore((state) => state.multiplier)
  const errors = useGameStore((state) => state.errors)
  const assemblyScore = useGameStore((state) => state.assemblyScore)
  const postState = useGameStore((state) => state.postState)
  const powered = useGameStore((state) => state.powered)
  const selectPart = useGameStore((state) => state.selectPart)
  const selectTool = useGameStore((state) => state.selectTool)
  const placePart = useGameStore((state) => state.placePart)
  const removePart = useGameStore((state) => state.removePart)
  const useTool = useGameStore((state) => state.useTool)
  const requestAssemblyHelp = useGameStore((state) => state.requestAssemblyHelp)
  const assemblyHelp = useGameStore((state) => state.assemblyHelp)
  const powerOn = useGameStore((state) => state.powerOn)
  const goBios = useGameStore((state) => state.goBios)

  const [tab, setTab] = useState<Tab>('pecas')
  const [result, setResult] = useState<PlacementResult | null>(null)
  const [postOpen, setPostOpen] = useState(false)
  const [show3d, setShow3d] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [helpMessage, setHelpMessage] = useState<string | null>(null)
  const [helpSlot, setHelpSlot] = useState<SlotId | null>(null)
  const helpTimer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (helpTimer.current) window.clearTimeout(helpTimer.current)
    }
  }, [])

  const doneSet = useMemo(() => new Set(doneSteps), [doneSteps])
  const nextStep = nextRecommendedStep(doneSet)
  const next = nextStep ? STEP_BY_ID[nextStep] : null

  const handlePlace = (slotId: SlotId) => {
    if (!selectedPart) {
      setResult({
        ok: false,
        code: 'no-selection',
        message: 'Selecione uma peça no inventário e clique no encaixe correspondente.',
        severity: 'warning',
      })
      return
    }
    const placement = placePart(selectedPart, slotId)
    setResult(placement)
  }

  const handlePower = () => {
    powerOn()
    setPostOpen(true)
  }

  const handleBios = () => {
    setPostOpen(false)
    goBios()
  }

  const handleHelp = (kind: AssemblyHelpKind) => {
    const help = requestAssemblyHelp(kind)
    setHelpMessage(help.message)
    setHelpOpen(false)
    if (help.ok && help.slot) {
      setHelpSlot(help.slot)
      if (helpTimer.current) window.clearTimeout(helpTimer.current)
      helpTimer.current = window.setTimeout(() => setHelpSlot(null), 9000)
    }
  }

  const tabButton = (id: Tab, label: string, icon: typeof ListChecks) => {
    const Icon = icon
    return (
      <button
        type="button"
        onClick={() => setTab(id)}
        aria-pressed={tab === id}
        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider transition ${tab === id ? 'bg-neon-cyan/15 text-neon-cyan' : 'text-slate-500 hover:text-slate-300'}`}
      >
        <Icon size={13} aria-hidden="true" />
        {label}
      </button>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-black text-white">Módulo A — Bancada de montagem</h2>
          <p className="text-xs text-slate-500">Monte na ordem lógica, valide a compatibilidade e ligue o PC para testar o POST.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ActionButton icon={HelpCircle} tone="violet" onClick={() => setHelpOpen(true)}>
            Preciso de ajuda
          </ActionButton>
          <ActionButton icon={show3d ? X : Box} tone="slate" onClick={() => setShow3d((value) => !value)}>
            {show3d ? 'Fechar vista 3D' : 'Vista 3D'}
          </ActionButton>
          <PrimaryButton icon={Power} onClick={handlePower}>
            Ligar o PC
          </PrimaryButton>
        </div>
      </div>

      {helpMessage && (
        <Feedback kind="hint" title="Ajuda de montagem">
          {helpMessage}
        </Feedback>
      )}

      {show3d && (
        <Panel title="Vista 3D do gabinete" subtitle="Arraste para girar, use a roda para aproximar. A cena é carregada sob demanda." icon={Box} actions={<button type="button" onClick={() => setShow3d(false)} className="rounded-lg border border-slate-700 p-1.5 text-slate-400 hover:text-white" aria-label="Fechar vista 3D"><X size={16} /></button>}>
          <div className="p-2">
            <Suspense fallback={<div className="grid h-[360px] place-items-center text-xs text-slate-500">Carregando a vista 3D...</div>}>
              <ThreeDPC />
            </Suspense>
          </div>
        </Panel>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <Panel
            title="Gabinete aberto"
            subtitle="Clique em um slot vazio para encaixar a peça selecionada; clique na peça instalada para remover."
            icon={Cpu}
            actions={
              <div className="flex items-center gap-1.5">
                <Chip tone={powered ? 'emerald' : 'slate'}>
                  <span className={`h-1.5 w-1.5 rounded-full ${powered ? 'bg-neon-emerald' : 'bg-slate-500'}`} />
                  {powered ? 'energizado' : 'desligado'}
                </Chip>
                <Chip tone="cyan">×{multiplier.toFixed(1)}</Chip>
              </div>
            }
          >
            <div className="p-2 sm:p-3">
              <BenchSvg
                installed={installed}
                selectedPart={selectedPart}
                onPlace={handlePlace}
                onRemove={removePart}
                powered={powered}
                poweredGood={postState === 'ok'}
                highlightSlot={helpSlot}
              />
            </div>
          </Panel>

          {result && (
            <div key={`${result.code}-${Date.now()}`} className="animate-pop">
              <Feedback kind={result.severity === 'error' ? 'error' : result.severity === 'warning' ? 'warning' : 'success'} title={result.ok ? 'Encaixe validado' : 'Encaixe recusado'}>
                {result.message}
              </Feedback>
            </div>
          )}

          <Panel title="Registro da bancada" icon={ScrollText} subtitle="Cada ação registra pontos, avisos ou erros.">
            <div className="max-h-64 space-y-1.5 overflow-y-auto p-3">
              {log.length === 0 && <p className="py-4 text-center text-xs text-slate-600">Nenhuma ação registrada ainda.</p>}
              {log.map((entry) => (
                <div key={entry.id} className="flex items-start gap-2 rounded-lg border border-slate-800/70 bg-ink-950/40 px-2.5 py-2">
                  <span className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${entry.tipo === 'ok' ? 'bg-neon-emerald' : entry.tipo === 'erro' ? 'bg-neon-rose' : entry.tipo === 'aviso' ? 'bg-neon-amber' : 'bg-neon-cyan'}`} aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-200">{entry.titulo}</p>
                    {entry.detalhe && <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">{entry.detalhe}</p>}
                  </div>
                  <div className="shrink-0 text-right">
                    {typeof entry.pontos === 'number' && entry.pontos > 0 && <p className="font-mono text-[11px] font-bold text-neon-amber">+{entry.pontos}</p>}
                    <p className="font-mono text-[9px] text-slate-600">{new Date(entry.at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <div className="space-y-3 lg:sticky lg:top-20 lg:self-start">
          <Panel title="Progresso da montagem" icon={Gauge}>
            <div className="space-y-3 p-3">
              <Progress value={doneSteps.length} max={ASSEMBLY_STEPS.length} label={`${doneSteps.length} de ${ASSEMBLY_STEPS.length} etapas`} />
              <div className="grid grid-cols-3 gap-1.5">
                <Stat label="Pontos" value={assemblyScore.toLocaleString('pt-BR')} tone="amber" />
                <Stat label="Erros" value={errors} tone={errors ? 'rose' : 'slate'} />
                <Stat label="Multiplicador" value={`×${multiplier.toFixed(1)}`} tone={multiplier < 1 ? 'rose' : 'emerald'} />
              </div>

              <div className="rounded-xl border border-neon-cyan/25 bg-neon-cyan/5 p-3">
                <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-neon-cyan">
                  <Lightbulb size={13} aria-hidden="true" />
                  Próximo passo recomendado
                </p>
                {next ? (
                  <>
                    <p className="mt-1 text-sm font-bold text-white">{next.titulo}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">{next.descricao}</p>
                    <p className="mt-1 font-mono text-[11px] font-bold text-neon-amber">+{next.pontos} pts</p>
                  </>
                ) : (
                  <p className="mt-1 text-sm font-bold text-neon-emerald">Montagem completa. Ligue o PC para testar.</p>
                )}
              </div>

              <ActionButton icon={Play} tone="emerald" className="w-full" onClick={handlePower}>
                Executar teste de bancada
              </ActionButton>
              <p className="text-center text-[10px] text-slate-600">O POST mostra o que está faltando e como corrigir.</p>
            </div>
          </Panel>

          <Panel
            title="Painel de trabalho"
            icon={Wrench}
            actions={
              <div className="flex gap-0.5" role="tablist" aria-label="Painel de trabalho">
                {tabButton('pecas', 'Peças', Wrench)}
                {tabButton('etapas', 'Etapas', ListChecks)}
                {tabButton('registro', 'Log', ScrollText)}
              </div>
            }
          >
            <div className="p-3">
              {tab === 'pecas' && (
                <Inventory
                  selectedPart={selectedPart}
                  selectedTool={selectedTool}
                  usedParts={usedParts}
                  onSelectPart={selectPart}
                  onSelectTool={selectTool}
                  onUseTool={useTool}
                  toolsUsed={tools}
                />
              )}

              {tab === 'etapas' && (
                <ol className="space-y-1.5">
                  {ASSEMBLY_STEPS.map((step, index) => {
                    const done = doneSet.has(step.id)
                    const isNext = step.id === nextStep
                    return (
                      <li key={step.id} className={`flex gap-2 rounded-lg border px-2.5 py-2 ${done ? 'border-neon-emerald/20 bg-neon-emerald/5' : isNext ? 'border-neon-cyan/40 bg-neon-cyan/5' : 'border-slate-800/70 bg-ink-950/30'}`}>
                        <span className="mt-0.5 shrink-0">
                          {done ? <CheckCircle2 size={15} className="text-neon-emerald" aria-hidden="true" /> : isNext ? <Circle size={15} className="text-neon-cyan" aria-hidden="true" /> : <Circle size={15} className="text-slate-600" aria-hidden="true" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className={`text-xs font-bold ${done ? 'text-slate-400 line-through' : isNext ? 'text-neon-cyan' : 'text-slate-300'}`}>
                            {index + 1}. {step.titulo}
                            {step.opcional && <span className="ml-1 text-[9px] font-normal uppercase text-slate-500">opcional</span>}
                          </p>
                          <p className="mt-0.5 text-[10px] leading-snug text-slate-500">{step.descricao}</p>
                        </div>
                        <span className="shrink-0 font-mono text-[10px] font-bold text-neon-amber">+{step.pontos}</span>
                      </li>
                    )
                  })}
                </ol>
              )}

              {tab === 'registro' && (
                <div className="space-y-2 text-xs text-slate-400">
                  <p className="flex items-center gap-1.5 font-bold text-slate-200">
                    <Sparkles size={14} className="text-neon-cyan" aria-hidden="true" />
                    Como pontuar nesta etapa
                  </p>
                  <p>Cada encaixe correto soma os pontos da peça multiplicados pelo seu multiplicador atual.</p>
                  <p>Um encaixe incompatível ou uma etapa fora de ordem reduz o multiplicador em 0,1, até o mínimo de 0,5.</p>
                  <p>Usar a pulseira antiestática, a pasta térmica e a chave Phillips rende pontos de boas práticas.</p>
                  <p>Se travar, o botão “Preciso de ajuda” oferece uma dica por 20 pontos ou a resolução assistida por 50 pontos; a etapa resolvida pelo sistema não rende os pontos dela.</p>
                  <p>O teste de bancada não dá pontos diretamente: ele libera o POST e a configuração da BIOS.</p>
                </div>
              )}
            </div>
          </Panel>
        </div>
      </div>

      <Modal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Preciso de ajuda"
        subtitle="Cada ajuda entra no registro e desconta pontos da montagem. Use quando estiver realmente travado."
      >
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => handleHelp('hint')}
            className="w-full rounded-2xl border border-neon-violet/40 bg-neon-violet/10 p-4 text-left transition hover:bg-neon-violet/15 active:scale-[0.99]"
          >
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-neon-violet/40 bg-neon-violet/10 text-neon-violet">
                <Lightbulb size={20} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center justify-between gap-2 text-sm font-extrabold text-white">
                  Dica orientada
                  <span className="rounded-lg border border-neon-violet/40 bg-ink-950/40 px-2 py-1 font-mono text-xs text-neon-violet">
                    −{ASSEMBLY_HELP_COSTS.hint} pts
                  </span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  Mostra a peça certa e destaca o encaixe por alguns segundos. Você continua fazendo a montagem.
                </p>
                <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {assemblyHelp.hint} dica(s) usada(s)
                </p>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleHelp('solve')}
            className="w-full rounded-2xl border border-neon-amber/40 bg-neon-amber/10 p-4 text-left transition hover:bg-neon-amber/15 active:scale-[0.99]"
          >
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-neon-amber/40 bg-neon-amber/10 text-neon-amber">
                <Wand2 size={20} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center justify-between gap-2 text-sm font-extrabold text-white">
                  Resolver a etapa por mim
                  <span className="rounded-lg border border-neon-amber/40 bg-ink-950/40 px-2 py-1 font-mono text-xs text-neon-amber">
                    −{ASSEMBLY_HELP_COSTS.solve} pts
                  </span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  O sistema encaixa a peça ou usa a ferramenta, mas a etapa não rende pontos. A ajuda também é descontada.
                </p>
                <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {assemblyHelp.solve} resolução(ões) assistida(s)
                </p>
              </div>
            </div>
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-slate-800 bg-ink-950/50 p-3 text-xs leading-relaxed text-slate-400">
          No módulo de diagnóstico, as três dicas escalonadas continuam disponíveis e custam 15, 25 e 35 pontos, nesta ordem.
        </div>
      </Modal>

      <PostScreen open={postOpen} onClose={() => setPostOpen(false)} onBios={handleBios} />
    </div>
  )
}
