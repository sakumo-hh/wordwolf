import { useState } from 'react'
import { useGame } from '../context/GameContext'
import styles from './WordReveal.module.css'

export default function WordReveal() {
  const { myWord, players, confirmedCount, send } = useGame()
  const [revealed, setRevealed] = useState(false)
  const [confirmed, setConfirmed] = useState(false)

  function handleConfirm() {
    send({ type: 'word_confirmed' })
    setConfirmed(true)
  }

  return (
    <div className={styles.container}>
      <h2 className={styles.heading}>あなたのワード</h2>
      <p className={styles.desc}>他の人に見せないように確認してください</p>

      <div
        className={`${styles.card} ${revealed ? styles.revealed : ''}`}
        onClick={() => !confirmed && setRevealed(true)}
      >
        {revealed ? (
          <span className={styles.word}>{myWord}</span>
        ) : (
          <span className={styles.tap}>タップして確認</span>
        )}
      </div>

      {revealed && !confirmed && (
        <button className={styles.confirmBtn} onClick={handleConfirm}>
          確認した
        </button>
      )}

      {confirmed && (
        <div className={styles.waiting}>
          <p>全員の確認を待っています...</p>
          <p className={styles.count}>{confirmedCount} / {players.length} 人確認済み</p>
        </div>
      )}
    </div>
  )
}
