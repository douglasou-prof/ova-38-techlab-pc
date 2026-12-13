import { ArrowLeft, CheckCircle2, ChevronRight, Cpu, Fan, Gauge, HardDrive, MonitorCog, Save, ShieldCheck, Sparkles, XCircle } from 'lucide-react'
import { BOOT_OPTIONS, FAN_PROFILES, evaluateBios, type BootOption, type FanProfile } from '../data/bios'
import { PART_BY_ID } from '../data/hardware'
import { useGameStore } from '../store/useGameStore'
import { ActionButton, Chip, Feedback, Panel, PrimaryButton, Progress, Toggle } from './ui'

export function BiosScreen() {
  const bios = useGameStore((state) => state.bios)
  const storedEvaluation = useGameStore((state) => state.biosEvaluation)
  const biosSaved = useGameStore((state) => state.biosSaved)
  const installed = useGameStore((state) => state.installed)
  const assemblyScore = useGameStore((state) => state.assemblyScore)
  const setBoot = useGameStore((state) => state.setBoot)
  const setFan = useGameStore((state) => state.setFan)
  const setBios = useGameStore((state) => state.setBios)
  const saveBios = useGameStore((state) => state.saveBios)
  const goArena = useGameStore((state) => state.goArena)
  const goAssembly = useGameStore((state) => state.goAssembly)

  const evaluation = storedEvaluation ?? evaluateBios(bios)

  const cpu = installed.cpu ? PART_BY_ID[installed.cpu].nome : 'Não detectado'
  const ram = installed.ram1 ? `${installed.ram2 ? '2 × ' : '1 × '}${PART_BY_ID[installed.ram1].nome}` : 'Não detectada'
  const storage = installed.m2
    ? PART_BY_ID[installed.m2].nome
    : installed.sata
      ? PART_BY_ID[installed.sata].nome
      : 'Nenhum dispositivo'

  const selectBoot = (slot: 'boot1' | 'boot2', value: BootOption) => setBoot(slot, value)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-white">Módulo B — BIOS/UEFI</h2>
          <p className="text-xs text-slate-500">Configure o firmware como um técnico faria antes de entregar o equipamento.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ActionButton icon={ArrowLeft} tone="slate" onClick={goAssembly}>
            Voltar à bancada
          </ActionButton>
          {biosSaved ? (
            <PrimaryButton icon={ChevronRight} onClick={goArena}>
              Ir para a oficina
            </PrimaryButton>
          ) : (
            <PrimaryButton icon={Save} onClick={() => saveBios()}>
              Salvar e sair (F10)
            </PrimaryButton>
          )}
        </div>
      </div>

      {biosSaved && (
        <Feedback kind="success" title="Configuração salva">
          O sistema encontrou o SSD e iniciou. A pontuação da BIOS foi somada à sessão. Siga para a oficina de diagnóstico.
        </Feedback>
      )}

      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <Panel className="self-start" title="Setup — firmware de demonstração" subtitle="As opções reproduzem uma UEFI AMI simplificada." icon={MonitorCog} actions={<Chip tone="cyan">F10 salva</Chip>}>
          <div className="scanline space-y-4 bg-black/50 p-4 font-mono text-xs text-neon-emerald">
            <div className="grid gap-1 border-b border-slate-800 pb-3 text-[11px]">
              <p><span className="text-slate-500">CPU:</span> {cpu}</p>
              <p><span className="text-slate-500">Memória:</span> {ram} {bios.xmp ? '(XMP ativo)' : '(2133 MHz, XMP off)'}</p>
              <p><span className="text-slate-500">Storage:</span> {storage}</p>
            </div>

            <section>
              <h3 className="mb-2 flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-neon-cyan">
                <HardDrive size={13} aria-hidden="true" />
                Boot
              </h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {(['boot1', 'boot2'] as const).map((slot) => (
                  <label key={slot} className="block rounded-lg border border-slate-800 bg-ink-950/60 px-2.5 py-2">
                    <span className="mb-1 block text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      {slot === 'boot1' ? '1º dispositivo' : '2º dispositivo'}
                    </span>
                    <select
                      value={bios[slot]}
                      onChange={(event) => selectBoot(slot, event.target.value as BootOption)}
                      className="w-full rounded-md border border-slate-700 bg-ink-900 px-2 py-1.5 font-mono text-xs text-slate-200 focus:border-neon-cyan focus:outline-none"
                    >
                      {BOOT_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
              {bios.boot1 === bios.boot2 && (
                <p className="mt-1.5 text-[10px] text-neon-amber">Os dois dispositivos são iguais. Escolha opções diferentes.</p>
              )}
            </section>

            <section>
              <h3 className="mb-2 flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-neon-cyan">
                <Cpu size={13} aria-hidden="true" />
                Memória e segurança
              </h3>
              <div className="space-y-2">
                <Toggle
                  checked={bios.xmp}
                  onChange={(value) => setBios({ xmp: value })}
                  label="XMP/EXPO"
                  description="Aplica o perfil de desempenho da memória (3200 MHz nesta DDR4)."
                />
                <Toggle
                  checked={bios.secureBoot}
                  onChange={(value) => setBios({ secureBoot: value })}
                  label="Secure Boot"
                  description="Aceita apenas carregadores de boot assinados."
                />
              </div>
            </section>

            <section>
              <h3 className="mb-2 flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-neon-cyan">
                <Fan size={13} aria-hidden="true" />
                Refrigeração
              </h3>
              <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Curva da ventoinha">
                {FAN_PROFILES.map((profile) => (
                  <button
                    key={profile}
                    type="button"
                    onClick={() => setFan(profile as FanProfile)}
                    aria-pressed={bios.fanProfile === profile}
                    className={`rounded-lg border px-2 py-2 text-[11px] font-bold transition ${bios.fanProfile === profile ? 'border-neon-emerald/60 bg-neon-emerald/15 text-neon-emerald' : 'border-slate-700 bg-ink-900/60 text-slate-400 hover:border-slate-600'}`}
                  >
                    {profile}
                  </button>
                ))}
              </div>
            </section>

            <div className="border-t border-slate-800 pt-2 text-[10px] text-slate-500">
              <span className="kbd">F10</span> Salvar e sair · <span className="kbd">F9</span> Padrões · <span className="kbd">Del</span> Entrar no setup
            </div>
          </div>
        </Panel>

        <div className="space-y-3">
          <Panel title="Avaliação da configuração" icon={Gauge} subtitle="Cada ajuste correto vale pontos.">
            <div className="space-y-3 p-3">
              <Progress value={evaluation?.score ?? 0} max={evaluation?.maxScore ?? 200} label={`${evaluation?.score ?? 0} de ${evaluation?.maxScore ?? 200} pontos`} />
              <ul className="space-y-1.5">
                {(evaluation?.items ?? []).map((item) => (
                  <li key={item.id} className={`rounded-lg border px-2.5 py-2 text-xs ${item.ok ? 'border-neon-emerald/25 bg-neon-emerald/5' : 'border-slate-800 bg-ink-950/40'}`}>
                    <div className="flex items-start gap-2">
                      {item.ok ? <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-neon-emerald" aria-hidden="true" /> : <XCircle size={15} className="mt-0.5 shrink-0 text-slate-600" aria-hidden="true" />}
                      <div>
                        <p className={`font-bold ${item.ok ? 'text-slate-200' : 'text-slate-400'}`}>{item.label} <span className="font-mono text-[10px] text-neon-amber">+{item.points}</span></p>
                        <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500">{item.message}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              {evaluation?.bootError && <Feedback kind="error" title="Ordem de boot inválida">{evaluation.bootError}</Feedback>}
            </div>
          </Panel>

          <Panel title="Boas práticas de entrega" icon={ShieldCheck}>
            <ul className="space-y-2 p-3 text-xs text-slate-400">
              <li className="flex gap-2"><Sparkles size={14} className="mt-0.5 shrink-0 text-neon-cyan" aria-hidden="true" /> O SSD com o sistema deve ser o primeiro dispositivo de boot.</li>
              <li className="flex gap-2"><Sparkles size={14} className="mt-0.5 shrink-0 text-neon-cyan" aria-hidden="true" /> Deixe o USB em segundo para manutenção sem alterar a ordem depois.</li>
              <li className="flex gap-2"><Sparkles size={14} className="mt-0.5 shrink-0 text-neon-cyan" aria-hidden="true" /> Ative XMP/EXPO para usar a frequência nominal da memória.</li>
              <li className="flex gap-2"><Sparkles size={14} className="mt-0.5 shrink-0 text-neon-cyan" aria-hidden="true" /> Secure Boot ativo reduz o risco de carregadores não assinados.</li>
            </ul>
          </Panel>

          <div className="surface-soft px-3 py-2 text-[11px] text-slate-500">
            Pontuação acumulada na montagem: <span className="font-bold text-neon-amber">{assemblyScore.toLocaleString('pt-BR')}</span> pontos.
          </div>
        </div>
      </div>
    </div>
  )
}
