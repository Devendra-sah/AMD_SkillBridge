import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './index.css'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import Footer from './components/Footer'
import Profile from './pages/Profile'
import GitHubAnalyzer from './pages/GitHubAnalyzer'
import Jobs from './pages/Jobs'
import SkillGap from './pages/SkillGap'
import Challenge from './pages/Challenge'
import Leaderboard from './pages/Leaderboard'
import Home from './pages/Home'

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <BrowserRouter>
      <Navbar onSidebarToggle={() => setSidebarOpen(!sidebarOpen)} sidebarOpen={sidebarOpen} />
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      <main className="main-content" style={{
        paddingTop: '64px',
        paddingLeft: sidebarOpen ? '240px' : '64px',
        minHeight: '100vh',
        transition: 'padding-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/analyzer" element={<GitHubAnalyzer />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/skillgap" element={<SkillGap />} />
          <Route path="/challenge" element={<Challenge />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      <Footer sidebarOpen={sidebarOpen} />
      <style>{`
        @media (max-width: 768px) {
          .main-content {
            padding-left: 0 !important;
          }
          .sidebar-toggle-btn {
            display: none !important;
          }
          footer {
            margin-left: 0 !important;
          }
        }
      `}</style>
    </BrowserRouter>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
