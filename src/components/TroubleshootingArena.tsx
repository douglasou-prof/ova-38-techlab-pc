import { useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Battery,
  Cable,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Cpu,
  Eye,
  Fan,
  Gauge,
  HardDrive,
  Lightbulb,
  MemoryStick,
  MonitorPlay,
  Power,
  Search,
  Stethoscope,
  Thermometer,
  Usb,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import { CASES, HINT_PENALTY, type CaseSymptom } from '../data/cases'
import { useGameStore } from '../store/useGameStore'
import { CaseAnimation } from './CaseAnimation'
import { ActionButton, Chip, Feedback, Modal, Panel, PrimaryButton, Progress } from './ui'

const INSPECTION_ICONS: Record<string, LucideIcon> = {
  eye: Eye,
  cable: Cable,
  memory: MemoryStick,
  search: Search,
  power: Power,
  fan: Fan,
  paste: Gauge,
  temperature: Thermometer,
  chip: Cpu,
  disk: HardDrive,
  gpu: MonitorPlay,
  usb: Usb,
  battery: Battery,
}

const BEEP_LABEL: Record<string, string> = {
  none: 'sem bipes',
  ok: '1 bipe curto',
  ram: '3 bipes curtos',
  gpu: '1 longo + 2 curtos',
  cpu: '1 bipe longo',
}

function Symptom({ label, value, tone }: { label: string; value: string; tone: 'ok' | 'bad' | 'warn' }) {
  const color = tone === 'ok' ? 'text-neon-emerald' : tone === 'bad' ? 'text-neon-rose' : 'text-neon-amber'
  return (
    <div className="surface-soft px-2 py-1.5">
      <p className="text-[9px] font-extrabold uppercase tracking-wider text-slate-500">{label}</p>
      <p className={`mt-0.5 text-[11px] font-bold ${color}`}>{value}</p>
    </div>
  )
}

function Symptoms({ symptoms }: { symptoms: CaseSymptom }) {
  return (
    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
      <Symptom label="Energia" value={symptoms.power === 'on' ? 'liga' : 'não liga'} tone={symptoms.power === 'on' ? 'ok' : 'bad'} />
      <Symptom label="Ventoinhas" value={symptoms.fans ? 'giram' : 'paradas'} tone={symptoms.fans ? 'ok' : 'bad'} />
      <Symptom label="LEDs" value={symptoms.leds ? 'acesos' : 'apagados'} tone={symptoms.leds ? 'ok' : 'bad'} />
      <Symptom label="Vídeo" value={symptoms.video ? 'com imagem' : 'sem imagem'} tone={symptoms.video ? 'ok' : 'bad'} />
      <Symptom label="Bipes" value={BEEP_LABEL[symptoms.beeps] ?? symptoms.beeps} tone={symptoms.beeps === 'ok' ? 'ok' : symptoms.beeps === 'none' ? 'warn' : 'bad'} />
      <Symptom label="Temperatura" value={symptoms.temperature === 'hot' ? 'alta' : 'normal'} tone={symptoms.temperature === 'hot' ? 'bad' : 'ok'} />
      <Symptom label="Ruído" value={symptoms.noise ?? 'normal'} tone={symptoms.noise ? 'warn' : 'ok'} />
      <Symptom label="Tela" value={symptoms.video ? 'sistema' : 'sem sinal'} tone={symptoms.video ? 'ok' : 'warn'} />
    </div>
  )
}

export function TroubleshootingArena() {
  const caseIndex = useGameStore((state) => state.caseIndex)
  const cases = useGameStore((state) => state.cases)
  const arenaScore = useGameStore((state) => state.arenaScore)
  const inspectCase = useGameStore((state) => state.inspectCase)
  const useHint = useGameStore((state) => state.useHint)
  const applyCaseAction = useGameStore((state) => state.applyCaseAction)
  const clearCaseAnimation = useGameStore((state) => state.clearCaseAnimation)
  const nextCase = useGameStore((state) => state.nextCase)
  const [showGuide, setShowGuide] = useState(false)

  const item = CASES[caseIndex]
  const state = cases[item.id]
  const solvedCount = CASES.filter((candidate) => cases[candidate.id].resolvido).length
  const isLast = caseIndex === CASES.length - 1
  const resultOpen = Boolean(state.animacao && state.resultado)
  const solved = state.resolvido
  const correctAction = item.acoes.find((action) => action.id === item.correta)
  const potential = Math.max(20, 100 - HINT_PENALTY.slice(0, state.dicasUsadas).reduce((total, value) => total + value, 0) - state.erros * 30 - state.parciais * 10)

  const advance = () => {
    if (solved) nextCase()
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-white">Módulo C — Oficina de diagnóstico</h2>
          <p className="text-xs text-slate-500">Inspecione antes de trocar peças. Cada caso aceita uma única ação corretiva.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Chip tone="violet">{solvedCount} de {CASES.length} resolvidos</Chip>
          <Chip tone="amber">{arenaScore.toLocaleString('pt-BR')} pts</Chip>
          <ActionButton icon={CircleHelp} tone="slate" onClick={() => setShowGuide(true)}>
            Como jogar
          </ActionButton>
        </div>
      </div>

      <Panel title="Fila de ordens de serviço" icon={Stethoscope} subtitle="A oficina segue uma sequência fixa de dificuldade crescente.">
        <div className="space-y-2 p-3">
          <Progress value={solvedCount} max={CASES.length} label={`${solvedCount} de ${CASES.length} casos concluídos`} />
          <div className="flex flex-wrap gap-1">
            {CASES.map((candidate, index) => {
              const done = cases[candidate.id].resolvido
              const current = index === caseIndex
              return (
                <span
                  key={candidate.id}
                  title={`${candidate.numero}. ${candidate.titulo}`}
                  className={`grid h-7 w-7 place-items-center rounded-lg border font-mono text-[10px] font-bold ${done ? 'border-neon-emerald/40 bg-neon-emerald/10 text-neon-emerald' : current ? 'border-neon-cyan/60 bg-neon-cyan/15 text-neon-cyan' : 'border-slate-800 bg-ink-950/40 text-slate-600'}`}
                >
                  {String(candidate.numero).padStart(2, '0')}
                </span>
              )
            })}
          </div>
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-[1.05fr_1fr]">
        <div className="space-y-3">
          <Panel
            title={`Caso ${String(item.numero).padStart(2, '0')} — ${item.titulo}`}
            subtitle={item.area}
            icon={Wrench}
            actions={<Chip tone={item.dificuldade === 'Avançada' ? 'rose' : item.dificuldade === 'Intermediária' ? 'amber' : 'emerald'}>{item.dificuldade}</Chip>}
          >
            <div className="space-y-3 p-3">
              <div className="rounded-xl border border-slate-800 bg-ink-950/50 p-3">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-neon-violet">Ordem de serviço · {item.cliente}</p>
                <p className="mt-1.5 text-sm italic leading-relaxed text-slate-300">“{item.relato}”</p>
              </div>

              <div>
                <p className="label mb-1.5">Sintomas observados</p>
                <Symptoms symptoms={item.sintomas} />
                <p className="mt-2 rounded-lg border border-slate-800 bg-ink-950/40 px-2.5 py-1.5 text-[11px] leading-relaxed text-slate-400">{item.sintomas.message}</p>
              </div>
            </div>
          </Panel>

          <Panel title="Inspeções da bancada" icon={Eye} subtitle={`${state.inspecoes.length} de ${item.inspecoes.length} realizadas · inspecionar é gratuito`}>
            <div className="space-y-1.5 p-3">
              {item.inspecoes.map((inspection) => {
                const Icon = INSPECTION_ICONS[inspection.icon] ?? Search
                const revealed = state.inspecoes.includes(inspection.id)
                return (
                  <div key={inspection.id} className={`rounded-xl border ${revealed ? 'border-neon-cyan/25 bg-neon-cyan/5' : 'border-slate-800 bg-ink-950/30'}`}>
                    <button
                      type="button"
                      onClick={() => inspectCase(item.id, inspection.id)}
                      disabled={revealed}
                      className="flex w-full items-center gap-2 px-2.5 py-2 text-left disabled:cursor-default"
                    >
                      <Icon size={15} className={revealed ? 'text-neon-cyan' : 'text-slate-500'} aria-hidden="true" />
                      <span className={`flex-1 text-xs font-bold ${revealed ? 'text-slate-200' : 'text-slate-400'}`}>{inspection.label}</span>
                      {revealed ? <CheckCircle2 size={14} className="text-neon-emerald" aria-hidden="true" /> : <Search size={13} className="text-slate-600" aria-hidden="true" />}
                    </button>
                    {revealed && <p className="border-t border-neon-cyan/10 px-2.5 py-1.5 pl-9 text-[11px] leading-relaxed text-slate-400">{inspection.result}</p>}
                  </div>
                )
              })}
            </div>
          </Panel>
        </div>

        <div className="space-y-3">
          <Panel title="Ações de reparo" icon={Wrench} subtitle="Uma ação correta resolve o caso; erros e melhorias parciais reduzem a pontuação.">
            <div className="space-y-1.5 p-3">
              {item.acoes.map((action) => (
                <button
                  key={action.id}
                  type="button"
                  disabled={solved}
                  onClick={() => applyCaseAction(item.id, action.id)}
                  className="flex w-full items-center gap-2 rounded-xl border border-slate-800 bg-ink-950/40 px-2.5 py-2 text-left text-xs font-bold text-slate-300 transition hover:border-neon-violet/40 hover:bg-neon-violet/5 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowRight size={13} className="shrink-0 text-neon-violet" aria-hidden="true" />
                  <span className="flex-1">{action.label}</span>
                </button>
              ))}
              {solved && (
                <div className="pt-1">
                  <PrimaryButton icon={isLast ? Gauge : ChevronRight} className="w-full" onClick={advance}>
                    {isLast ? 'Encerrar e ver resultado' : 'Próximo caso'}
                  </PrimaryButton>
                </div>
              )}
            </div>
          </Panel>

          <Panel title="Dicas escalonadas" icon={Lightbulb} subtitle="Cada dica revelada desconta pontos desta ordem de serviço.">
            <div className="space-y-2 p-3">
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>{state.dicasUsadas} de 3 dicas usadas</span>
                <span className="font-mono font-bold text-neon-amber">potencial {potential} pts</span>
              </div>
              {item.dicas.map((hint, index) => {
                const revealed = state.dicasUsadas > index
                return (
                  <div key={hint} className={`rounded-xl border px-2.5 py-2 text-[11px] leading-relaxed ${revealed ? 'border-neon-violet/30 bg-neon-violet/5 text-slate-300' : 'border-slate-800 bg-ink-950/30 text-slate-600'}`}>
                    <p className="mb-0.5 flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-wider text-neon-violet">
                      <Lightbulb size={11} aria-hidden="true" />
                      Dica {index + 1} · −{HINT_PENALTY[index]} pts
                    </p>
                    {revealed ? hint : <span className="italic">Ainda não revelada.</span>}
                  </div>
                )
              })}
              {state.dicasUsadas < 3 && !solved && (
                <ActionButton icon={Lightbulb} tone="violet" className="w-full" onClick={() => useHint(item.id)}>
                  Revelar dica {state.dicasUsadas + 1} (−{HINT_PENALTY[state.dicasUsadas]} pts)
                </ActionButton>
              )}
            </div>
          </Panel>

          {solved && (
            <Feedback kind="success" title={`Caso resolvido — ${state.pontos} pontos`}>
              {correctAction?.message} A explicação técnica aparece no resumo do caso.
            </Feedback>
          )}

          {state.erros + state.parciais > 0 && !solved && (
            <Feedback kind="warning" title="Tentativas sem sucesso">
              {state.erros} erro(s) e {state.parciais} melhora(s) parcial(is). Volte às inspeções e confirme o sintoma antes da próxima ação.
            </Feedback>
          )}
        </div>
      </div>

      <Modal
        open={resultOpen}
        onClose={() => clearCaseAnimation(item.id)}
        title={state.resultado === 'success' ? 'Reparo concluído' : state.resultado === 'partial' ? 'Melhora parcial' : 'A falha persiste'}
        subtitle={`${item.cliente} · ${item.titulo}`}
        wide
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-slate-500">
              {state.resultado === 'success' ? `+${state.pontos} pontos nesta ordem de serviço` : 'A pontuação do caso ainda está disponível.'}
            </span>
            <div className="flex gap-2">
              {state.resultado === 'success' ? (
                <PrimaryButton icon={isLast ? Gauge : ChevronRight} onClick={() => { clearCaseAnimation(item.id); advance() }}>
                  {isLast ? 'Encerrar e ver resultado' : 'Próximo caso'}
                </PrimaryButton>
              ) : (
                <ActionButton icon={Search} tone="cyan" onClick={() => clearCaseAnimation(item.id)}>
                  Continuar diagnosticando
                </ActionButton>
              )}
            </div>
          </div>
        }
      >
        <div className="space-y-3">
          {state.animacao && state.resultado && <CaseAnimation kind={state.animacao} outcome={state.resultado} />}
          <Feedback
            kind={state.resultado === 'success' ? 'success' : state.resultado === 'partial' ? 'warning' : 'error'}
            title={state.resultado === 'success' ? 'Ação correta' : state.resultado === 'partial' ? 'Quase lá' : 'Ação incorreta'}
          >
            {state.mensagem}
          </Feedback>

          {state.resultado === 'success' ? (
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-xl border border-neon-cyan/25 bg-neon-cyan/5 p-3">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-neon-cyan">Explicação técnica</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">{item.explicacao}</p>
              </div>
              <div className="rounded-xl border border-neon-emerald/25 bg-neon-emerald/5 p-3">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-neon-emerald">Lição para a bancada</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">{item.licao}</p>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-ink-950/40 p-3">
              <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                <AlertTriangle size={12} aria-hidden="true" />
                Pista de raciocínio
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Reveja os sintomas e as inspeções já realizadas. A ação correta é uma das {item.acoes.length} opções e custa menos do que trocar peças sem diagnóstico.
              </p>
            </div>
          )}
        </div>
      </Modal>

      <Modal
        open={showGuide}
        onClose={() => setShowGuide(false)}
        title="Como funciona a oficina"
        subtitle="O roteiro de diagnóstico usado nesta etapa"
      >
        <ol className="space-y-2 text-sm text-slate-300">
          <li><strong className="text-neon-cyan">1. Leia o relato e os sintomas.</strong> Separe o que o cliente relata do que você consegue observar.</li>
          <li><strong className="text-neon-cyan">2. Inspecione antes de agir.</strong> Cada inspeção revela uma medida ou observação e não desconta pontos.</li>
          <li><strong className="text-neon-cyan">3. Use dicas com moderação.</strong> As dicas custam 15, 25 e 35 pontos, nesta ordem.</li>
          <li><strong className="text-neon-cyan">4. Escolha uma ação.</strong> Erros custam 30 pontos; melhoras parciais custam 10. O tempo também desconta até 20 pontos.</li>
          <li><strong className="text-neon-cyan">5. Leia a explicação.</strong> Ao acertar, você recebe a causa técnica e a lição para a bancada.</li>
        </ol>
        <p className="mt-3 text-xs leading-relaxed text-slate-500">
          A pontuação do caso começa em 100 pontos e nunca fica abaixo de 20 quando o caso é resolvido. Os dez casos somam até 1.000 pontos.
        </p>
      </Modal>
    </div>
  )
}
