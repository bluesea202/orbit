const planetQuestions = {quiz: questionBank['수성'], 'venus-quiz': questionBank['금성']}
for (const trigger of document.querySelectorAll('.open-quiz')) {
  const dialog = document.getElementById(trigger.getAttribute('aria-controls'))
  const questions = planetQuestions[dialog.id]
  const score = dialog.querySelector('.score')
  const next = document.createElement('button')
  next.className = 'next-question'
  const progress = document.createElement('progress')
  progress.max = questions.length
  progress.setAttribute('aria-label', '맞힌 문제 수')
  dialog.append(progress)
  let current = 0
  let cards
  function show(index) {
    current = index
    cards.forEach((card, i) => { card.hidden = i !== index })
    score.textContent = (index + 1) + ' / ' + cards.length
    progress.value = index
    next.disabled = true
    next.textContent = index === cards.length - 1 ? '퀴즈 마치기' : '다음 문제 →'
    if (dialog.open) cards[index].querySelector('h3').focus()
  }
  const missed = new Map()
  const review = document.createElement('div')
  review.className = 'review'
  review.innerHTML = '<h3 tabindex="-1"></h3><p class="wrong"></p><p class="reason"></p><p class="answer"></p><p class="why"></p>'
  dialog.append(review)
  let page = -1

  function showReview() {
    page++
    cards[current].hidden = true
    progress.hidden = true
    review.hidden = false
    const heading = review.querySelector('h3')
    const index = [...missed.keys()][page]
    if (index === undefined) {
      score.textContent = '완료'
      heading.textContent = '모든 문제를 한 번에 맞혔어요!'
      next.textContent = '마치기'
    } else {
      const [question, options, key, why, reason] = questions[index]
      score.textContent = '오답 풀이 ' + (page + 1) + ' / ' + missed.size
      heading.textContent = (index + 1) + '. ' + question
      review.querySelector('.wrong').textContent = '내가 고른 오답  ·  ' + [...missed.get(index)].map(i => options[i]).join(', ')
      review.querySelector('.reason').textContent = reason || ''
      review.querySelector('.answer').textContent = '정답  ·  ' + options[key]
      review.querySelector('.why').textContent = why
      next.textContent = page + 1 < missed.size ? '다음 풀이 →' : '마치기'
    }
    heading.focus()
  }

  function start() {
    missed.clear()
    page = -1
    review.hidden = true
    progress.hidden = false
    review.querySelectorAll('p').forEach(p => { p.textContent = '' })
    cards = renderQuiz(dialog, questions, index => {
      progress.value = index + 1
      next.disabled = false
      if (index === cards.length - 1) next.textContent = missed.size ? '오답 풀이 보기 →' : '결과 보기 →'
      next.focus({preventScroll:true})
    }, (index, choice) => {
      if (!missed.has(index)) missed.set(index, new Set())
      missed.get(index).add(choice)
    })
    dialog.append(next)
    show(0)
  }
  next.onclick = () => {
    if (next.disabled) return
    if (current + 1 < cards.length) return show(current + 1)
    if (page < 0 || page + 1 < missed.size) return showReview()
    dialog.close()
    cards.forEach(card => card.remove())
    start()
  }
  start()
  trigger.addEventListener('click', () => dialog.showModal())
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const box = dialog.getBoundingClientRect()
    const {clientX: x, clientY: y} = event
    if (x < box.left || x > box.right || y < box.top || y > box.bottom) dialog.close()
  })
  dialog.addEventListener('close', () => trigger.focus())
}


