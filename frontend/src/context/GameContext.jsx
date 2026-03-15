import { createContext, useCallback, useContext, useRef, useState } from 'react'
import { WS_BASE_URL } from '../config'

const GameContext = createContext(null)

export function GameProvider({ children }) {
  const [roomCode, setRoomCode] = useState(null)
  const [playerId, setPlayerId] = useState(null)
  const [playerName, setPlayerName] = useState(null)
  const [isHost, setIsHost] = useState(false)
  const [players, setPlayers] = useState([])
  const [phase, setPhase] = useState('lobby') // lobby | word_reveal | discussion | voting | last_chance | result
  const [myWord, setMyWord] = useState(null)
  const [isWolf, setIsWolf] = useState(false)
  const [discussionEndTime, setDiscussionEndTime] = useState(null)
  const [votedPlayerIds, setVotedPlayerIds] = useState([])
  const [hasVoted, setHasVoted] = useState(false)
  const [eliminatedPlayer, setEliminatedPlayer] = useState(null)
  const [gameResult, setGameResult] = useState(null)
  const [confirmedCount, setConfirmedCount] = useState(0)
  const wsRef = useRef(null)

  const connect = useCallback((code, pid) => {
    const base = WS_BASE_URL || `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}`
    const ws = new WebSocket(`${base}/ws/${code}/${pid}`)

    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data)
      handleMessage(msg)
    }

    ws.onclose = () => {
      wsRef.current = null
    }

    wsRef.current = ws
  }, [])

  const handleMessage = (msg) => {
    switch (msg.type) {
      case 'player_joined':
      case 'player_left':
        setPlayers(msg.players)
        break

      case 'game_started':
        setMyWord(msg.your_word)
        setIsWolf(msg.is_wolf)
        setConfirmedCount(0)
        setPhase('word_reveal')
        break

      case 'word_confirm_updated':
        setConfirmedCount(msg.confirmed_count)
        break

      case 'discussion_started':
        setDiscussionEndTime(Date.now() + msg.duration_seconds * 1000)
        setPhase('discussion')
        break

      case 'voting_started':
        setPhase('voting')
        break

      case 'vote_cast':
        setVotedPlayerIds((prev) => [...new Set([...prev, msg.voter_id])])
        break

      case 'last_chance':
        setEliminatedPlayer({ id: msg.eliminated_player_id, name: msg.eliminated_name })
        setPhase('last_chance')
        break

      case 'game_over':
        setGameResult(msg)
        setPhase('result')
        break
    }
  }

  const send = useCallback((data) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data))
    }
  }, [])

  const reset = useCallback(() => {
    wsRef.current?.close()
    wsRef.current = null
    setRoomCode(null)
    setPlayerId(null)
    setPlayerName(null)
    setIsHost(false)
    setPlayers([])
    setPhase('lobby')
    setMyWord(null)
    setIsWolf(false)
    setDiscussionEndTime(null)
    setVotedPlayerIds([])
    setHasVoted(false)
    setEliminatedPlayer(null)
    setGameResult(null)
    setConfirmedCount(0)
  }, [])

  return (
    <GameContext.Provider
      value={{
        roomCode, setRoomCode,
        playerId, setPlayerId,
        playerName, setPlayerName,
        isHost, setIsHost,
        players, setPlayers,
        phase,
        myWord,
        isWolf,
        discussionEndTime,
        votedPlayerIds,
        hasVoted, setHasVoted,
        eliminatedPlayer,
        gameResult,
        confirmedCount,
        connect,
        send,
        reset,
      }}
    >
      {children}
    </GameContext.Provider>
  )
}

export function useGame() {
  return useContext(GameContext)
}
