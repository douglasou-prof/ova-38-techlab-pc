import { useEffect } from 'react'
import { AssemblyLab } from './components/AssemblyLab'
import { BiosScreen } from './components/BiosScreen'
import { HomeScreen } from './components/HomeScreen'
import { Hud } from './components/Hud'
import { Layout } from './components/Layout'
import { RankingModal } from './components/RankingModal'
import { ResultScreen } from './components/ResultScreen'
import { TeacherPanel } from './components/TeacherPanel'
import { TroubleshootingArena } from './components/TroubleshootingArena'
import { useGameStore } from './store/useGameStore'

export default function App() {
  const phase = useGameStore((state) => state.phase)
  const startedAt = useGameStore((state) => state.startedAt)
  const tick = useGameStore((state) => state.tick)
  const saveBios = useGameStore((state) => state.saveBios)

  useEffect(() => {
    if (!startedAt) return
    const interval = window.setInterval(() => tick(), 1000)
    return () => window.clearInterval(interval)
  }, [startedAt, tick])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [phase])

  useEffect(() => {
    if (phase !== 'bios') return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'F10') {
        event.preventDefault()
        saveBios()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, saveBios])

  return (
    <Layout>
      {phase !== 'home' && <Hud />}
      {phase === 'home' && <HomeScreen />}
      {phase === 'assembly' && <AssemblyLab />}
      {phase === 'bios' && <BiosScreen />}
      {phase === 'arena' && <TroubleshootingArena />}
      {phase === 'result' && <ResultScreen />}
      <RankingModal />
      <TeacherPanel />
    </Layout>
  )
}
