function renderQuiz(quiz, questions, onSolved, onMiss) {
  const score = quiz.querySelector('.score, #score')
  const solved = new Set()
  function updateScore() {
    if (!onSolved) score.textContent = solved.size + ' / ' + questions.length + ' 정답'
  }
  updateScore()
  return questions.map(([question, options, key, why], index) => {
    const card = document.createElement('div')
    card.className = 'card'
    card.innerHTML = '<small></small><h3 tabindex="-1"></h3><div class="choices"></div><p aria-live="polite"></p>'
    card.querySelector('small').textContent = 'Q ' + String(index + 1).padStart(2, '0')
    card.querySelector('h3').textContent = question
    quiz.append(card)
    options.forEach((label, choice) => {
      const button = document.createElement('button')
      button.textContent = label
      card.querySelector('.choices').append(button)
      button.onclick = () => {
        const ok = choice === key
        card.querySelectorAll('button').forEach(item => {
          item.setAttribute('aria-pressed', item === button)
          item.disabled = ok
        })
        card.querySelector('p').textContent = ok ? '정답이에요! ' + why : '다시 골라 보세요.'
        if (!ok) return onMiss?.(index, choice)
        solved.add(index)
        updateScore()
        onSolved?.(index)
      }
    })
    return card
  })
}
const sidebar = document.querySelector('aside#quiz')
if (sidebar) renderQuiz(sidebar, questionBank['홈'])

