import { useGame } from '../context/GameContext'
import styles from './WaitingRoom.module.css'

const CAPACITY = 4

export default function WaitingRoom() {
  const { roomCode, players, isHost, send } = useGame()
  const isFull = players.length >= CAPACITY

  return (
    <div className={styles.container}>
      <h2 className={styles.heading}>ルーム待機中</h2>

      <div className={styles.codeBox}>
        <span className={styles.codeLabel}>ルームコード</span>
        <span className={styles.code}>{roomCode}</span>
      </div>

      <div className={styles.playerSection}>
        <p className={styles.playerCount}>
          {players.length} / {CAPACITY} 人
        </p>
        <ul className={styles.playerList}>
          {players.map((p) => (
            <li key={p.player_id} className={styles.playerItem}>
              <span className={styles.playerName}>{p.name}</span>
              {p.is_host && <span className={styles.hostBadge}>ホスト</span>}
            </li>
          ))}
          {Array.from({ length: CAPACITY - players.length }).map((_, i) => (
            <li key={`empty-${i}`} className={`${styles.playerItem} ${styles.empty}`}>
              <span>待機中...</span>
            </li>
          ))}
        </ul>
      </div>

      {isHost && (
        <button
          className={styles.startBtn}
          disabled={!isFull}
          onClick={() => send({ type: 'start_game' })}
        >
          {isFull ? 'ゲームを開始する' : `あと ${CAPACITY - players.length} 人待っています`}
        </button>
      )}

      {!isHost && (
        <p className={styles.waitingMsg}>ホストがゲームを開始するまでお待ちください</p>
      )}
    </div>
  )
}
