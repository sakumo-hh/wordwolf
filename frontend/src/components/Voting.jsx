import { useGame } from '../context/GameContext'
import styles from './Voting.module.css'

export default function Voting() {
  const { players, playerId, votedPlayerIds, hasVoted, setHasVoted, send } = useGame()

  function vote(targetId) {
    send({ type: 'vote', target_player_id: targetId })
    setHasVoted(true)
  }

  const votedCount = votedPlayerIds.length

  return (
    <div className={styles.container}>
      <h2 className={styles.heading}>投票</h2>
      <p className={styles.desc}>ウルフだと思う人に投票してください</p>

      <p className={styles.progress}>
        {votedCount} / {players.length} 人が投票済み
      </p>

      {!hasVoted ? (
        <ul className={styles.playerList}>
          {players
            .filter((p) => p.player_id !== playerId)
            .map((p) => (
              <li key={p.player_id}>
                <button className={styles.voteBtn} onClick={() => vote(p.player_id)}>
                  {p.name}
                </button>
              </li>
            ))}
        </ul>
      ) : (
        <div className={styles.waitBox}>
          <p>投票しました。全員の投票を待っています...</p>
          <ul className={styles.playerList}>
            {players.map((p) => (
              <li key={p.player_id} className={styles.playerItem}>
                <span>{p.name}</span>
                {votedPlayerIds.includes(p.player_id) && (
                  <span className={styles.doneBadge}>投票済み</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
