import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGame } from '../context/GameContext'
import { API_BASE_URL } from '../config'
import styles from './TopPage.module.css'

export default function TopPage() {
  const navigate = useNavigate()
  const { setRoomCode, setPlayerId, setPlayerName, setIsHost, setPlayers, connect } = useGame()

  const [mode, setMode] = useState(null) // 'create' | 'join'
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleCreate(e) {
    e.preventDefault()
    if (!name.trim()) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/rooms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ player_name: name.trim() }),
      })
      const data = await res.json()
      setRoomCode(data.room_code)
      setPlayerId(data.player_id)
      setPlayerName(name.trim())
      setIsHost(true)
      connect(data.room_code, data.player_id)
      navigate(`/room/${data.room_code}`)
    } catch {
      setError('ルームの作成に失敗しました')
    } finally {
      setLoading(false)
    }
  }

  async function handleJoin(e) {
    e.preventDefault()
    if (!name.trim() || !code.trim()) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/rooms/${code.trim().toUpperCase()}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ player_name: name.trim() }),
      })
      if (!res.ok) {
        const data = await res.json()
        setError(data.detail || 'ルームへの入室に失敗しました')
        return
      }
      const data = await res.json()
      const roomCode = code.trim().toUpperCase()
      setRoomCode(roomCode)
      setPlayerId(data.player_id)
      setPlayerName(name.trim())
      setIsHost(false)
      connect(roomCode, data.player_id)
      navigate(`/room/${roomCode}`)
    } catch {
      setError('ルームへの入室に失敗しました')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>ワードウルフ</h1>
      <p className={styles.subtitle}>言葉で騙し、騙され、ウルフを探せ。</p>

      {!mode && (
        <div className={styles.buttons}>
          <button className={styles.btnPrimary} onClick={() => setMode('create')}>
            ルームを作る
          </button>
          <button className={styles.btnSecondary} onClick={() => setMode('join')}>
            ルームに入る
          </button>
        </div>
      )}

      {mode === 'create' && (
        <form className={styles.form} onSubmit={handleCreate}>
          <h2>ルームを作る</h2>
          <input
            className={styles.input}
            type="text"
            placeholder="あなたの名前"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={12}
            autoFocus
          />
          {error && <p className={styles.error}>{error}</p>}
          <button className={styles.btnPrimary} type="submit" disabled={!name.trim() || loading}>
            {loading ? '作成中...' : '作成する'}
          </button>
          <button className={styles.btnGhost} type="button" onClick={() => setMode(null)}>
            戻る
          </button>
        </form>
      )}

      {mode === 'join' && (
        <form className={styles.form} onSubmit={handleJoin}>
          <h2>ルームに入る</h2>
          <input
            className={styles.input}
            type="text"
            placeholder="あなたの名前"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={12}
            autoFocus
          />
          <input
            className={`${styles.input} ${styles.codeInput}`}
            type="text"
            placeholder="ルームコード"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            maxLength={6}
          />
          {error && <p className={styles.error}>{error}</p>}
          <button
            className={styles.btnPrimary}
            type="submit"
            disabled={!name.trim() || !code.trim() || loading}
          >
            {loading ? '入室中...' : '入室する'}
          </button>
          <button className={styles.btnGhost} type="button" onClick={() => setMode(null)}>
            戻る
          </button>
        </form>
      )}
    </div>
  )
}
