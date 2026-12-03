const planetButtons = document.querySelectorAll('.planet-nav button')

function selectPlanetGroup(selected) {
  for (const button of planetButtons) {
    const active = button === selected
    button.setAttribute('aria-pressed', String(active))
    document.getElementById(button.getAttribute('aria-controls')).hidden = !active
  }
}

for (const button of planetButtons) {
  button.addEventListener('click', () => selectPlanetGroup(button))
}
