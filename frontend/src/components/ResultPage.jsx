import { useGame } from '../context/GameContext'
import { useNavigate } from 'react-router-dom'
import styles from './ResultPage.module.css'

export default function ResultPage() {
  const { gameResult, playerName, reset } = useGame()
  const navigate = useNavigate()

  const isWolfWin = gameResult?.result === 'wolf_win'

  function handleBack() {
    reset()
    navigate('/')
  }

  return (
    <div className={styles.container}>
      <div className={styles.icon}>{isWolfWin ? '🐺' : '👥'}</div>

      <h2 className={`${styles.result} ${isWolfWin ? styles.wolfWin : styles.citizenWin}`}>
        {isWolfWin ? 'ウルフの勝利！' : '市民の勝利！'}
      </h2>

      <div className={styles.wordBox}>
        <div className={styles.wordRow}>
          <span className={styles.wordLabel}>市民のワード</span>
          <span className={styles.wordValue}>{gameResult?.citizen_word}</span>
        </div>
        <div className={styles.wordRow}>
          <span className={styles.wordLabel}>ウルフのワード</span>
          <span className={`${styles.wordValue} ${styles.wolfWord}`}>{gameResult?.wolf_word}</span>
        </div>
      </div>

      <div className={styles.infoBox}>
        <p>
          ウルフは <strong>{gameResult?.wolf_name}</strong> でした
        </p>
        {gameResult?.wolf_guess !== undefined && (
          <p>
            ウルフの回答：<strong>{gameResult.wolf_guess || '（未回答）'}</strong>
          </p>
        )}
        {gameResult?.reason === 'tie_vote' && (
          <p className={styles.note}>同票のためウルフが勝利しました</p>
        )}
      </div>

      <button className={styles.backBtn} onClick={handleBack}>
        トップに戻る
      </button>
    </div>
  )
}
