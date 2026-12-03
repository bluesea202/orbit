const c=document.querySelector('canvas'),g=c.getContext('2d')
function draw(){
const w=c.width=c.clientWidth*2,h=c.height=c.clientHeight*2,compact=w/h<1.52
let seed=84
const rand=()=> (seed=seed*16807%2147483647)/2147483647
g.fillStyle='#050509';g.fillRect(0,0,w,h)
for(let k=0;k<w*h/1250;k++){
g.fillStyle='rgba(255,246,230,'+rand()*.82+')'
g.beginPath();g.arc(rand()*w,rand()*h,rand()**5*1.9+.4,0,7);g.fill()
}
g.translate(w*(compact?.56:.68),h*(compact?.32:.43));g.rotate(-.36)
const r=Math.min(w*.218,h*(compact?.245:.34))
function rings(front){
g.save();g.scale(1,.265)
for(let j=1200;j<2300;j+=2){
if(j>1940&&j<2000||j>2190&&j<2200)continue
g.strokeStyle='rgba(242,210,172,'+(rand()*.45+.25)*(j<1500?.29:j>2000?.66:1)+')'
g.lineWidth=r*.0022;g.beginPath();g.arc(0,0,r*j/1000,front?0:Math.PI,front?Math.PI:2*Math.PI);g.stroke()
}g.restore()}
rings(false)
g.save();g.beginPath();g.arc(0,0,r,0,7);g.clip()
for(let y=-r;y<=r;y++){
let v=y/r,t=158+16*Math.sin(v*17)+6*Math.sin(v*64)+rand()*10+25*Math.cos(v*5)
g.fillStyle='rgb('+(t+44)+','+t+','+(t-43)+')';g.fillRect(-r,y,2*r,2)
}
let shade=g.createRadialGradient(-r*.62,-r*.64,0,0,0,r*1.05)
;['#fff5d6','#ffe2b677','#a64c2111','#170e12aa','#06050aff'].forEach((s,j)=>shade.addColorStop(j/4,s))
g.fillStyle=shade;g.fillRect(-r,-r,2*r,2*r);g.restore();rings(true)
}
new ResizeObserver(draw).observe(c)
