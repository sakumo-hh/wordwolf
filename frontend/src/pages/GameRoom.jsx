import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGame } from '../context/GameContext'
import WaitingRoom from '../components/WaitingRoom'
import WordReveal from '../components/WordReveal'
import Discussion from '../components/Discussion'
import Voting from '../components/Voting'
import LastChance from '../components/LastChance'
import ResultPage from '../components/ResultPage'

export default function GameRoom() {
  const navigate = useNavigate()
  const { playerId, phase } = useGame()

  // コンテキストが空の場合（リロード等）はトップへ
  useEffect(() => {
    if (!playerId) navigate('/')
  }, [playerId, navigate])

  switch (phase) {
    case 'lobby':       return <WaitingRoom />
    case 'word_reveal': return <WordReveal />
    case 'discussion':  return <Discussion />
    case 'voting':      return <Voting />
    case 'last_chance': return <LastChance />
    case 'result':      return <ResultPage />
    default:            return null
  }
}
