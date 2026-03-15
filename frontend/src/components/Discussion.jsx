import { useEffect, useState } from 'react'
import { useGame } from '../context/GameContext'
import styles from './Discussion.module.css'

function formatTime(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export default function Discussion() {
  const { players, isHost, send, discussionEndTime } = useGame()
  const [remaining, setRemaining] = useState(discussionEndTime - Date.now())

  useEffect(() => {
    const id = setInterval(() => {
      const r = discussionEndTime - Date.now()
      setRemaining(r)
      if (r <= 0) clearInterval(id)
    }, 500)
    return () => clearInterval(id)
  }, [discussionEndTime])

  const isUrgent = remaining < 30000

  return (
    <div className={styles.container}>
      <h2 className={styles.heading}>ディスカッション</h2>

      <div className={`${styles.timer} ${isUrgent ? styles.urgent : ''}`}>
        {remaining > 0 ? formatTime(remaining) : '終了'}
      </div>

      <p className={styles.hint}>ウルフは誰？みんなで話し合おう</p>

      <ul className={styles.playerList}>
        {players.map((p) => (
          <li key={p.player_id} className={styles.playerItem}>
            <span>{p.name}</span>
            {p.is_host && <span className={styles.badge}>ホスト</span>}
          </li>
        ))}
      </ul>

      {isHost && (
        <button
          className={styles.endBtn}
          onClick={() => send({ type: 'end_discussion' })}
        >
          投票へ進む
        </button>
      )}
    </div>
  )
}
