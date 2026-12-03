const galaxy = document.querySelector('canvas')
const ctx = galaxy.getContext('2d')

function drawGalaxy() {
  const scale = Math.min(devicePixelRatio, 2)
  const w = galaxy.clientWidth, h = galaxy.clientHeight
  galaxy.width = w * scale
  galaxy.height = h * scale
  ctx.scale(scale, scale)
  let seed = 671
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  function dot(x, y, size, color, alpha) {
    ctx.fillStyle = color
    ctx.globalAlpha = alpha
    ctx.fillRect(x, y, size, size)
  }
  for (let n = 0; n < w * h / 240; n++) {
    dot(random()*w, random()*h, random()**5*1.8 + .5, '#e9eeff', random())
  }
  const narrow = w < 710
  ctx.translate(w*(narrow ? .54 : .66), h*(narrow ? .32 : .46))
  ctx.rotate(-.42)
  ctx.scale(1, .57)
  const radius = Math.min(w*.51, h*.86)
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = 1
  const glow = ctx.createRadialGradient(0,0,0,0,0,radius)
  glow.addColorStop(0,'#fff5cf')
  glow.addColorStop(.09,'#ffac6380')
  glow.addColorStop(.32,'#875dbb40')
  glow.addColorStop(1,'#3340ae00')
  ctx.fillStyle = glow
  ctx.fillRect(-radius,-radius,2*radius,2*radius)
  for (let n = 0; n < 34000; n++) {
    const r = random()**1.3
    const a = n%2*Math.PI + 6*Math.sqrt(r) + (random()+random()-1)*1.15
    const scatter = () => (random()+random()-1)*.14
    const color = r < .21 ? '#ffbf87' : random()<.18 ? '#ff937c' : '#86acff'
    dot(radius*(Math.cos(a)*r+scatter()),radius*(Math.sin(a)*r+scatter()),
      .65+random()**5*2.4,color,(1-r)*random()*.76)
  }
}
new ResizeObserver(drawGalaxy).observe(galaxy)
