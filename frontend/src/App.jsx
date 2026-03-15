import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { GameProvider } from './context/GameContext'
import TopPage from './pages/TopPage'
import GameRoom from './pages/GameRoom'

export default function App() {
  return (
    <BrowserRouter>
      <GameProvider>
        <Routes>
          <Route path="/" element={<TopPage />} />
          <Route path="/room/:roomCode" element={<GameRoom />} />
        </Routes>
      </GameProvider>
    </BrowserRouter>
  )
}
