const { chromium } = require('playwright')
const assert = require('node:assert/strict')

const BASE_URL = process.env.BASE_URL || 'http://localhost:5173'

const CORRECT = [
  ['ram-oxidada', 'abrir', 'limpar-ram'],
  ['pasta-ressecada', 'cooler', 'pasta-nova'],
  ['fonte-morta', 'tomada', 'trocar-fonte-650'],
  ['no-bootable', 'bios-lista', 'reconectar-sata'],
  ['bipes-ram', 'contar', 'trocar-pente'],
  ['fonte-fraca', 'etiqueta', 'fonte-650'],
  ['bsod-memoria', 'codigo', 'trocar-pente'],
  ['hd-clique', 'ouvir', 'backup-ssd'],
  ['usb-frontal', 'traseiras', 'reconectar-usb'],
  ['bateria-cmos', 'data', 'trocar-bateria'],
]

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`)
  })
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))

  await page.goto(BASE_URL, { waitUntil: 'networkidle' })
  assert.match(await page.title(), /IFPR HardLab/)
  await page.getByPlaceholder('Ex.: Ana Beatriz Souza').fill('Ana Beatriz Souza')
  await page.getByRole('button', { name: /Iniciar a bancada/ }).click()
  await page.waitForTimeout(500)
  assert.equal(await page.evaluate(() => window.__techlab.getState().phase), 'assembly')
  console.log('ok: início da sessão')

  const assembly = await page.evaluate(() => {
    const s = window.__techlab.getState()
    const results = []
    const place = (part, slot) => results.push({ part, slot, ...s.placePart(part, slot) })
    s.useTool('wrist')
    place('cpu-intel', 'cpu')
    s.useTool('paste')
    place('cooler-air', 'cooler')
    place('ram-ddr4', 'ram1')
    place('ram-ddr4', 'ram2')
    place('ssd-m2', 'm2')
    place('ssd-sata', 'sata')
    place('gpu-rtx', 'pcie')
    place('psu-650', 'psu')
    place('cable-sata', 'sataCable')
    place('cable-atx', 'atx24')
    place('cable-eps', 'eps8')
    place('cable-front', 'front')
    s.useTool('screwdriver')
    const st = window.__techlab.getState()
    return { results, done: st.doneSteps, installed: st.installed, score: st.score, assemblyScore: st.assemblyScore }
  })
  assert.ok(assembly.results.every((item) => item.ok), JSON.stringify(assembly.results.filter((item) => !item.ok)))
  assert.equal(assembly.done.length, 13)
  assert.equal(Object.keys(assembly.installed).length, 12)
  assert.equal(assembly.score, assembly.assemblyScore)
  console.log('ok: 13 etapas de montagem e 11 encaixes')

  await page.getByRole('button', { name: 'Ligar o PC' }).click()
  await page.waitForTimeout(700)
  assert.equal(await page.evaluate(() => window.__techlab.getState().postState), 'ok')
  console.log('ok: POST concluído')

  await page.getByRole('button', { name: /Entrar na BIOS/ }).click()
  await page.waitForTimeout(300)
  const bios = await page.evaluate(() => {
    const s = window.__techlab.getState()
    s.setBoot('boot1', 'SSD M.2')
    s.setBoot('boot2', 'USB')
    s.setBios({ xmp: true, secureBoot: true })
    s.setFan('Balanceado')
    return s.saveBios()
  })
  assert.equal(bios.canBoot, true)
  assert.equal(await page.evaluate(() => window.__techlab.getState().biosSaved), true)
  assert.equal(await page.evaluate(() => window.__techlab.getState().biosScore), 200)
  console.log('ok: BIOS salva e bootável')

  await page.evaluate(() => window.__techlab.getState().goArena())
  await page.waitForTimeout(300)
  for (const [caseId, inspectionId, actionId] of CORRECT) {
    const resolved = await page.evaluate(
      ({ caseId, inspectionId, actionId }) => {
        const s = window.__techlab.getState()
        s.inspectCase(caseId, inspectionId)
        s.applyCaseAction(caseId, actionId)
        const ok = window.__techlab.getState().cases[caseId].resolvido
        window.__techlab.getState().nextCase()
        return ok
      },
      { caseId, inspectionId, actionId },
    )
    assert.equal(resolved, true, caseId)
  }
  const result = await page.evaluate(() => {
    const s = window.__techlab.getState()
    return {
      phase: s.phase,
      finished: s.finished,
      score: s.score,
      assembly: s.assemblyScore,
      bios: s.biosScore,
      arena: s.arenaScore,
      ranking: s.ranking.length,
    }
  })
  assert.equal(result.phase, 'result')
  assert.equal(result.finished, true)
  assert.equal(result.score, result.assembly + result.bios + result.arena)
  assert.ok(result.arena > 0)
  assert.ok(result.ranking >= 1)
  console.log('ok: 10 casos, relatório final e ranking')

  await page.getByRole('button', { name: 'Top 10', exact: true }).click()
  await page.waitForTimeout(200)
  assert.ok(await page.getByRole('dialog').count())
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Professor', exact: true }).click()
  await page.waitForTimeout(200)
  assert.ok(await page.getByRole('dialog').count())
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Sobre o OVA', exact: true }).click()
  await page.waitForTimeout(200)
  assert.ok(await page.getByRole('dialog').count())
  await page.keyboard.press('Escape')
  console.log('ok: modais de ranking, professor e sobre')

  await page.evaluate(() => window.__techlab.getState().reset())
  await page.evaluate(() => window.__techlab.getState().startSession({ nome: 'Teste Ajuda', turma: 'Teste', mode: 'aluno' }))
  await page.waitForTimeout(300)
  await page.evaluate(() => window.__techlab.getState().placePart('cpu-intel', 'cpu'))
  await page.getByRole('button', { name: /Preciso de ajuda/ }).click()
  await page.waitForTimeout(200)
  await page.getByText('Dica orientada').click()
  await page.waitForTimeout(300)
  const hint = await page.evaluate(() => {
    const s = window.__techlab.getState()
    return { score: s.score, tool: s.selectedTool, help: s.assemblyHelp.hint, penalty: s.helpPenalty }
  })
  assert.equal(hint.score, 40)
  assert.equal(hint.tool, 'wrist')
  assert.equal(hint.help, 1)
  assert.equal(hint.penalty, 20)
  await page.getByRole('button', { name: /Preciso de ajuda/ }).click()
  await page.waitForTimeout(200)
  await page.getByText('Resolver a etapa por mim').click()
  await page.waitForTimeout(300)
  const solve = await page.evaluate(() => {
    const s = window.__techlab.getState()
    return { score: s.score, done: s.doneSteps.includes('wrist'), help: s.assemblyHelp.solve, penalty: s.helpPenalty }
  })
  assert.equal(solve.done, true)
  assert.equal(solve.help, 1)
  assert.equal(solve.penalty, 70)
  console.log('ok: dica orientada e resolução assistida')

  assert.deepEqual(errors, [])
  console.log('erros de console: nenhum')
  await browser.close()
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
