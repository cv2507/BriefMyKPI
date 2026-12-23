import { useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import { BriefProvider } from './context/BriefContext'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { ContactModal } from './components/ContactModal'
import { WorkspacePage } from './pages/WorkspacePage'
import { ScenariosPage } from './pages/ScenariosPage'
import { HowItWorksPage } from './pages/HowItWorksPage'
import { AboutPage } from './pages/AboutPage'

function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''))
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, hash])

  return null
}

function AppShell() {
  const [contactOpen, setContactOpen] = useState(false)

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F8F4] text-[#111111] print:min-h-0 print:bg-[#FFFFFF]">
      <ScrollManager />
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<WorkspacePage />} />
          <Route path="/scenarios" element={<ScenariosPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<WorkspacePage />} />
        </Routes>
      </main>
      <Footer onOpenContact={() => setContactOpen(true)} />
      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
      <Analytics />
    </div>
  )
}

export function App() {
  return (
    <BriefProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </BriefProvider>
  )
}

export default App
