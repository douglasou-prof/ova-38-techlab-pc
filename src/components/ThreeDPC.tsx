import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { Box, MousePointer2 } from 'lucide-react'
import { useGameStore } from '../store/useGameStore'

type Info = { label: string; description: string }

export default function ThreeDPC() {
  const containerRef = useRef<HTMLDivElement>(null)
  const installed = useGameStore((state) => state.installed)
  const powered = useGameStore((state) => state.powered)
  const [info, setInfo] = useState<Info | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
    } catch {
      setFailed(true)
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setSize(container.clientWidth, container.clientHeight)
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.1, 100)
    camera.position.set(4.2, 3.2, 5.4)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 4
    controls.maxDistance = 11
    controls.target.set(0, 0.2, 0)

    scene.add(new THREE.HemisphereLight(0x9be7ff, 0x0b1120, 1.6))
    const key = new THREE.DirectionalLight(0xffffff, 2.2)
    key.position.set(4, 6, 5)
    scene.add(key)
    const rim = new THREE.DirectionalLight(0x34d399, 1.2)
    rim.position.set(-4, 2, -3)
    scene.add(rim)

    const root = new THREE.Group()
    scene.add(root)

    const caseMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.7, roughness: 0.35 })
    const accentMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0e7490, emissiveIntensity: 0.8, metalness: 0.4, roughness: 0.3 })
    const boardMat = new THREE.MeshStandardMaterial({ color: 0x064e3b, metalness: 0.35, roughness: 0.65 })
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.3 })
    const violetMat = new THREE.MeshStandardMaterial({ color: 0x6d28d9, emissive: 0x312e81, emissiveIntensity: 0.4, metalness: 0.4, roughness: 0.4 })
    const greenMat = new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x065f46, emissiveIntensity: 0.5, metalness: 0.3, roughness: 0.4 })

    const add = (mesh: THREE.Mesh, label: string, description: string) => {
      mesh.userData = { label, description }
      root.add(mesh)
      return mesh
    }

    // Gabinete
    const caseBox = add(new THREE.Mesh(new THREE.BoxGeometry(6, 5.2, 3.2), caseMat), 'Gabinete', 'Estrutura mATX com painel lateral aberto e fluxo de ar frontal/traseiro.')
    caseBox.position.set(0, 0.2, 0)
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(caseBox.geometry), new THREE.LineBasicMaterial({ color: 0x334155 }))
    edges.position.copy(caseBox.position)
    root.add(edges)

    // Placa-mãe
    const board = add(new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.6, 0.12), boardMat), 'Placa-mãe', 'ASUS Prime B760M-A DDR4, chipset Intel B760, soquete LGA1700 e dois slots DDR4.')
    board.position.set(0.2, 0.3, -0.9)

    // CPU
    if (installed.cpu) {
      const cpu = add(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.12), metalMat), 'CPU', 'Processador no soquete LGA1700. O cooler precisa de pasta térmica e pressão uniforme.')
      cpu.position.set(-0.6, 0.9, -0.72)
    }

    // Cooler
    if (installed.cooler) {
      const cooler = add(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.42, 24), metalMat), 'Cooler', 'Dissipador com ventoinha. Aperte em cruz para distribuir a pressão.')
      cooler.rotation.x = Math.PI / 2
      cooler.position.set(-0.6, 0.95, -0.45)
      const fan = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 8, 24), accentMat)
      fan.position.set(-0.6, 0.95, -0.2)
      fan.userData = { label: 'Ventoinha do cooler', description: 'Gira quando o PC liga. Se não gira, verifique o conector CPU_FAN.' }
      root.add(fan)
    }

    // RAM
    const ramPositions = [1.05, 1.38]
    if (installed.ram1) {
      const ram = add(new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.45, 0.08), violetMat), 'Memória DDR4', 'Pente de 8 GB no slot A2. Dois pentes ativam o dual channel.')
      ram.position.set(ramPositions[0], 1.05, -0.78)
    }
    if (installed.ram2) {
      const ram = add(new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.45, 0.08), violetMat), 'Memória DDR4', 'Segundo pente no slot B2, completando o dual channel.')
      ram.position.set(ramPositions[1], 1.05, -0.78)
    }

    // SSD M.2
    if (installed.m2) {
      const ssd = add(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.16, 0.05), greenMat), 'SSD M.2', 'NVMe de 500 GB no slot M.2, sem cabos de dados.')
      ssd.position.set(0.35, 0.05, -0.55)
    }

    // GPU
    if (installed.pcie) {
      const gpu = add(new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.5, 0.9), new THREE.MeshStandardMaterial({ color: 0x1e1b4b, metalness: 0.6, roughness: 0.35 })), 'Placa de vídeo', 'RTX 3070 no PCIe x16. Consome até 220 W e exige alimentação auxiliar.')
      gpu.position.set(0.2, -0.55, -0.35)
      const gpuFan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 16), accentMat)
      gpuFan.rotation.x = Math.PI / 2
      gpuFan.position.set(-0.7, -0.55, 0.12)
      root.add(gpuFan)
    }

    // Fonte
    if (installed.psu) {
      const psu = add(new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 1.2), caseMat), 'Fonte', installed.psu === 'psu-500' ? 'Fonte de 500 W: fica no limite com a RTX 3070 e o i5-13600K.' : 'Fonte de 650 W: folga adequada para picos transitórios da GPU.')
      psu.position.set(-2.1, -1.7, -0.7)
    }

    // Armazenamento SATA
    if (installed.sata) {
      const sata = add(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.8, 0.3), greenMat), 'SSD SATA', 'SSD de 480 GB na baia. Exige cabo de dados e alimentação SATA.')
      sata.position.set(2.2, -1.4, -0.9)
    }

    // LEDs decorativos
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), new THREE.MeshBasicMaterial({ color: powered ? 0x34d399 : 0x475569 }))
    led.position.set(-2.8, -2.45, 1.55)
    root.add(led)

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    const onClick = (event: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(root.children, true)
      const hit = hits.find((item) => item.object.userData?.label)
      if (hit) {
        const data = hit.object.userData as Info
        setInfo({ label: data.label, description: data.description })
      }
    }
    renderer.domElement.addEventListener('click', onClick)

    let frame = 0
    let running = true
    const clock = new THREE.Clock()
    const animate = () => {
      if (!running) return
      frame = requestAnimationFrame(animate)
      const delta = clock.getDelta()
      controls.update()
      if (powered) {
        root.children.forEach((child) => {
          if (child.userData?.label === 'Ventoinha do cooler') child.rotation.z += delta * 6
        })
      }
      renderer.render(scene, camera)
    }
    animate()

    const resize = () => {
      if (!container) return
      const width = container.clientWidth
      const height = container.clientHeight
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(container)

    return () => {
      running = false
      cancelAnimationFrame(frame)
      observer.disconnect()
      renderer.domElement.removeEventListener('click', onClick)
      controls.dispose()
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose()
          if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose())
          else object.material.dispose()
        }
      })
      renderer.dispose()
      if (renderer.domElement.parentElement === container) container.removeChild(renderer.domElement)
    }
  }, [installed, powered])

  if (failed) {
    return (
      <div className="grid h-[360px] place-items-center rounded-xl border border-dashed border-slate-700 px-4 text-center">
        <div>
          <Box size={30} className="mx-auto text-slate-600" aria-hidden="true" />
          <p className="mt-2 text-sm font-bold text-slate-300">A vista 3D não está disponível neste navegador.</p>
          <p className="mt-1 text-xs text-slate-500">A bancada 2.5D continua funcionando normalmente. Verifique se o WebGL está ativado.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <div ref={containerRef} className="h-[360px] w-full overflow-hidden rounded-xl border border-slate-800 bg-ink-950" />
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <span className="flex items-center gap-1.5">
          <MousePointer2 size={13} aria-hidden="true" />
          Arraste para girar · roda para aproximar · clique em uma peça para ver a descrição.
        </span>
        {info && (
          <span className="rounded-lg border border-neon-cyan/30 bg-neon-cyan/10 px-2 py-1 text-neon-cyan">
            <strong>{info.label}:</strong> {info.description}
          </span>
        )}
      </div>
    </div>
  )
}
