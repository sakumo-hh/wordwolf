import { useState } from 'react'
import { useGame } from '../context/GameContext'
import styles from './LastChance.module.css'

export default function LastChance() {
  const { isWolf, eliminatedPlayer, send } = useGame()
  const [guess, setGuess] = useState('')
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    if (!guess.trim()) return
    send({ type: 'wolf_guess', word: guess.trim() })
    setSubmitted(true)
  }

  if (!isWolf) {
    return (
      <div className={styles.container}>
        <div className={styles.icon}>🐺</div>
        <h2 className={styles.heading}>ウルフが捕まった！</h2>
        <p className={styles.desc}>
          <strong>{eliminatedPlayer?.name}</strong> はウルフでした。
        </p>
        <p className={styles.waiting}>ウルフが市民のワードを当てようとしています...</p>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.icon}>🐺</div>
      <h2 className={styles.heading}>ラストチャンス！</h2>
      <p className={styles.desc}>市民のワードを当てれば逆転勝利！</p>

      {!submitted ? (
        <form className={styles.form} onSubmit={handleSubmit}>
          <input
            className={styles.input}
            type="text"
            placeholder="市民のワードは？"
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            autoFocus
          />
          <button className={styles.submitBtn} type="submit" disabled={!guess.trim()}>
            回答する
          </button>
        </form>
      ) : (
        <p className={styles.waiting}>回答しました。結果を待っています...</p>
      )}
    </div>
  )
}
