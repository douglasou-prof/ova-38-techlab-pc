const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')

const outDir = path.join(__dirname, '..', 'capturas')
fs.mkdirSync(outDir, { recursive: true })

const CORRECT = [
  ['ram-oxidada', 'limpar-ram'],
  ['pasta-ressecada', 'pasta-nova'],
  ['fonte-morta', 'trocar-fonte-650'],
  ['no-bootable', 'reconectar-sata'],
  ['bipes-ram', 'trocar-pente'],
  ['fonte-fraca', 'fonte-650'],
  ['bsod-memoria', 'trocar-pente'],
  ['hd-clique', 'backup-ssd'],
  ['usb-frontal', 'reconectar-usb'],
  ['bateria-cmos', 'trocar-bateria'],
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

  const shot = async (name, fullPage = true) => {
    await page.waitForTimeout(350)
    await page.screenshot({ path: path.join(outDir, name), fullPage })
    console.log('captura:', name)
  }

  await page.goto('http://localhost:5173', { waitUntil: 'networkidle' })
  await page.waitForSelector('text=Iniciar a bancada')
  await shot('01-home.png')

  await page.evaluate(() => {
    window.__techlab.getState().startSession({
      nome: 'Ana Beatriz Souza',
      turma: '2º ano — Técnico em Informática',
      mode: 'aluno',
    })
  })
  await shot('02-montagem.png')

  await page.evaluate(() => {
    const s = window.__techlab.getState()
    s.useTool('wrist')
    s.placePart('cpu-intel', 'cpu')
    s.useTool('paste')
    s.placePart('cooler-air', 'cooler')
    s.placePart('ram-ddr4', 'ram1')
    s.placePart('ram-ddr4', 'ram2')
    s.placePart('ssd-m2', 'm2')
    s.placePart('gpu-rtx', 'pcie')
    s.placePart('psu-650', 'psu')
    s.placePart('cable-atx', 'atx24')
    s.placePart('cable-eps', 'eps8')
    s.placePart('cable-front', 'front')
    s.useTool('screwdriver')
  })
  await shot('03-montagem-completa.png')

  await page.getByRole('button', { name: 'Ligar o PC' }).click()
  await page.waitForTimeout(600)
  await shot('04-post.png', false)

  await page.getByRole('button', { name: 'Entrar na BIOS/UEFI' }).click()
  await shot('05-bios.png')

  await page.evaluate(() => {
    const s = window.__techlab.getState()
    s.setBoot('boot1', 'SSD M.2')
    s.setBoot('boot2', 'USB')
    s.setBios({ xmp: true, secureBoot: true })
    s.setFan('Balanceado')
    s.saveBios()
  })
  await shot('06-bios-salva.png')

  await page.evaluate(() => window.__techlab.getState().goArena())
  await shot('07-oficina.png')

  await page.evaluate(() => {
    const s = window.__techlab.getState()
    s.inspectCase('ram-oxidada', 'ram-contatos')
    s.applyCaseAction('ram-oxidada', 'limpar-ram')
  })
  await page.waitForTimeout(500)
  await shot('08-reparo.png', false)

  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
  await page.evaluate((pairs) => {
    const s = window.__techlab.getState()
    for (const [caseId, actionId] of pairs) {
      s.applyCaseAction(caseId, actionId)
      s.nextCase()
    }
  }, CORRECT)
  await shot('09-resultado.png')

  await page.setViewportSize({ width: 390, height: 844 })
  await page.evaluate(() => window.__techlab.getState().reset())
  await page.waitForTimeout(300)
  await shot('10-mobile-home.png')

  await page.evaluate(() => {
    window.__techlab.getState().startSession({ nome: 'Ana Beatriz Souza', turma: '2º ano', mode: 'aluno' })
    window.__techlab.getState().goArena()
  })
  await shot('11-mobile-oficina.png')

  console.log('erros de console:', errors.length ? errors : 'nenhum')
  await browser.close()
  if (errors.length) process.exitCode = 1
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
