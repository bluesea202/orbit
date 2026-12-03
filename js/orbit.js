(() => {
  const $ = id => document.getElementById(id)
  const stage = $('stage'), info = $('info')
  const T = window.THREE
  let renderer
  try {
    renderer = new T.WebGLRenderer({antialias:true, alpha:true})
  } catch {
    $('hint').textContent = '3D 화면을 열려면 WebGL을 지원하는 브라우저에서 그래픽 가속을 켜 주세요.'
    $('tools').hidden = true
    return
  }
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(44,1,.015,1800)
  stage.append(renderer.domElement)
  const tau = Math.PI*2, vec = T.Vector3
  let seed=709
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  // Name, color, display radius, orbit radius, phase, period in days, facts.
  const data=[
    ['태양','SUN','#ffad43',4,0,0,0,'태양계의 중심에서 핵융합으로 에너지를 내는 별이에요.','약 139만 km','약 5,500 °C'],
    ['수성','MERCURY','#ada59d',.56,7,2.8,88,'태양에 가장 가까운 행성으로, 표면에 충돌구가 많아요.','4,880 km','88일'],
    ['금성','VENUS','#f3bd73',.89,10,1.15,224.7,'두꺼운 이산화 탄소 대기로 덮인 가장 뜨거운 행성이에요.','12,104 km','225일'],
    ['지구','EARTH','#458cef',1,13.7,3.78,365.25,'지표의 약 71%가 바다로 덮여 있어요. 곁에는 달이 공전해요.','12,742 km','365일'],
    ['화성','MARS','#d66641',.73,17.4,5.9,687,'표면의 산화 철 때문에 붉게 보이는 행성이에요.','6,779 km','687일'],
    ['목성','JUPITER','#dfb187',2.55,23.5,2.64,4333,'거대한 소용돌이인 대적점과 구름 띠가 특징이에요.','139,820 km','11.86년'],
    ['토성','SATURN','#e4c58d',2.15,31,0.44,10759,'얼음과 암석 조각이 넓고 얇은 고리를 이루고 있어요.','116,460 km','29.46년'],
    ['천왕성','URANUS','#8edade',1.48,38,3.51,30687,'자전축이 약 98도 기울어 옆으로 누운 듯 자전해요.','50,724 km','84년'],
    ['해왕성','NEPTUNE','#527bee',1.42,45,5.68,60190,'태양에서 가장 먼 행성으로 매우 빠른 바람이 불어요.','49,244 km','165년']
  ]
  // Seeded multiscale surface patterns, generated locally.
  function texture(i){
    const c=document.createElement('canvas'), g=c.getContext('2d')
    c.width=1024;c.height=512
    g.fillStyle=data[i][2];g.fillRect(0,0,1024,512)
    if([2,5,6,7,8].includes(i)){
      for(let y=0;y<512;y++){
        const v=Math.sin(y*.058)+.4*Math.sin(y*.17)+.17*Math.sin(y*.39)
        g.fillStyle=v>0?'#fff6df':'#7e3a20'
        g.globalAlpha=(Math.abs(v)*.24+rand()*.12)*(i===5?1:i===7?.12:.48)
        g.beginPath()
        for(let x=0;x<=1024;x+=4)g.lineTo(x,y+4*Math.sin(x*tau/512+y*.021)+2*Math.sin(x*tau/128+y*.03))
        g.lineWidth=2;g.strokeStyle=g.fillStyle;g.stroke()
      }
      if(i===5)for(let k=0;k<17;k++){
        g.globalAlpha=.75;g.fillStyle=k<4?'#f6d6ad':'#ae5234'
        g.beginPath();g.ellipse(755,308,52-k*2,25-k,0,0,tau);g.fill()
      }
    }
    for(let k=0;k<24000;k++){
      const x=rand()*1024,y=rand()*512,r=rand()**4*12+.4
      g.globalAlpha=(i===0?.48:i===4||i===1?.13:.035)*rand()
      g.fillStyle=i===0?(rand()<.55?'#fff881':'#f33b02'):(rand()<.55?'white':'#251311')
      g.beginPath();g.ellipse(x,y,r,r,0,0,tau);g.fill()
    }
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
    return map
  }
  function stars(count,belt=false){
    const points=[],colors=[]
    for(let n=0;n<count;n++){
      const a=rand()*tau,r=belt?19.5+rand()*1.9:280+rand()*380
      const y=belt?(rand()-.5)*.035:rand()*2-1,s=Math.sqrt(1-y*y)
      points.push(r*s*Math.cos(a),r*y,r*s*Math.sin(a))
      const color=new T.Color(rand()<.7?0xcadbff:0xffd4a3).multiplyScalar(.08+rand()**4*.9)
      colors.push(color.r,color.g,color.b)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    const cloud=new T.Points(geo,new T.PointsMaterial({vertexColors:true,size:belt?1.1:1.4,sizeAttenuation:false,transparent:true,opacity:belt?.48:.87}))
    scene.add(cloud);return cloud
  }
  stars(19000)
  const belt=stars(2500,true)
  scene.add(new T.AmbientLight(0xd7e4ff,1.05))
  const light=new T.PointLight(0xffefdc,3.5,0,0)
  scene.add(light)
  const paths=new T.Group();scene.add(paths)
  const sphere=new T.SphereGeometry(1,64,48)
  const bodies=data.map(([name,en,color,r,d,phase,period],i)=>{
    const group=new T.Group()
    const map=i===3 ? new T.TextureLoader().load(earthMapURL) : texture(i)
    if(i===3){
      map.colorSpace=T.SRGBColorSpace
      map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
    }
    const mesh=new T.Mesh(sphere,i?new T.MeshStandardMaterial({map,roughness:.86}):new T.MeshBasicMaterial({map}))
    if(i===3){
      // Lift shadows in linear color space and brighten blue ocean pixels only.
      mesh.material.onBeforeCompile = shader => {
        shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
          vec3 surface = diffuseColor.rgb;
          // Relative blue dominance keeps the darkest Pacific pixels in the mask.
          float blue = surface.b - max(surface.r, surface.g);
          float sea = smoothstep(0.09, 0.45, blue / max(surface.b, 0.001));
          sea *= 1.0 - smoothstep(0.18, 0.48, surface.r);
          vec3 daylight = pow(surface, vec3(0.79)) * vec3(1.12, 1.14, 1.04);
          float depthTone = smoothstep(0.0, 0.22, surface.b);
          vec3 water = mix(vec3(0.012, 0.135, 0.41), vec3(0.036, 0.32, 0.62), depthTone);
          daylight = mix(daylight, water + daylight * 0.36, sea);
          outgoingLight = daylight * 0.78 + outgoingLight * 0.65;
          #include <opaque_fragment>
        `)
      }
    }
    mesh.scale.setScalar(r);mesh.rotation.z=[0,0,.05,.41,.44,.05,.46,1.71,.49][i]
    group.add(mesh);scene.add(group)
    if(d){
      const curve=Array.from({length:256},(_,k)=>new vec(d*Math.cos(k*tau/256),0,d*Math.sin(k*tau/256)))
      paths.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(curve),new T.LineBasicMaterial({color:0x9eb8e0,transparent:true,opacity:.27})))
    }
    if(i===6){
      for(let j=0;j<86;j++){
        if(j>57&&j<63)continue
        const ring=new T.Mesh(new T.RingGeometry(2.65+j*.025,2.675+j*.025,160),new T.MeshBasicMaterial({color:0xf6d4a4,side:T.DoubleSide,transparent:true,opacity:.2+rand()*.62}))
        ring.rotation.x=Math.PI/2;ring.rotation.y=.46;group.add(ring)
      }
    }
    const tag=document.createElement('div');tag.className='tag';tag.textContent=name;stage.append(tag)
    const btn=document.createElement('button');btn.textContent=name;btn.style.setProperty('--dot',color)
    btn.onclick=()=>select(i);$('targets').append(btn)
    return {group,mesh,r,d,phase,period,tag,btn}
  })
  const moon=new T.Mesh(sphere,new T.MeshStandardMaterial({color:0xaaa9a6}))
  moon.scale.setScalar(.26);bodies[3].group.add(moon)
  const halo=document.createElement('canvas');halo.width=halo.height=256
  const ctx=halo.getContext('2d'),gradient=ctx.createRadialGradient(128,128,0,128,128,128)
  for(const [n,col] of [[0,'#fff8bd'],[.29,'#ffb643bb'],[.4,'#ff760045'],[.7,'#ff521011'],[1,'#ff520000']])gradient.addColorStop(n,col)
  ctx.fillStyle=gradient;ctx.fillRect(0,0,256,256)
  const glow=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(halo),blending:T.AdditiveBlending,depthWrite:false}))
  glow.scale.set(27,27,1);scene.add(glow)
  let selected=-1,yaw=0,pitch=.58,dist=100,goal=100,days=0,speed=1
  let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
  const offset=new vec(),center=new vec(),origin=new vec(),point=new vec()
  const home=()=>Math.max(105,49/Math.tan(22*Math.PI/180)/camera.aspect, 76/Math.sqrt(camera.aspect))
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(w,h)
    camera.aspect=w/h;camera.updateProjectionMatrix()
    if(selected<0)dist=goal=home()
  }
  new ResizeObserver(resize).observe(stage);resize()
  function select(i){
    offset.copy(center).sub(i<0?origin:bodies[i].group.position)
    selected=i
    info.hidden=i<0
    bodies.forEach((b,k)=>b.btn.setAttribute('aria-pressed',k===i))
    pitch=i<0?.58:.32;yaw=0
    if(i<0){goal=home();return}
    if(i===3){
      // Align the tilted globe with East Asia on entry.
      pitch=.68
      bodies[3].mesh.rotation.set(0,3.98,.41,'ZXY')
    }
    const [name,en,,r,,,,fact,size,period]=data[i]
    goal=r*(i===6?9:i===3?4.2:6)*Math.max(1,.85/camera.aspect)
    info.querySelector('small').textContent=en
    info.querySelector('h2').textContent=name
    info.querySelector('p').textContent=fact
    info.querySelector('dl').innerHTML='<dt>지름</dt><dd>'+size+'</dd><dt>'+(i?'공전 주기':'표면 온도')+'</dt><dd>'+period+'</dd>'
  }
  $('reset').onclick=$('close').onclick=()=>select(-1)
  function updatePause(){$('pause').textContent=paused?'▶　재생':'Ⅱ　일시정지'}
  updatePause()
  $('pause').onclick=()=>{paused=!paused;updatePause()}
  $('speed').onclick=()=>{speed=speed===1?5:speed===5?20:speed===20?.25:1;$('speed').textContent=speed+'×'}
  $('paths').onclick=()=>{$('paths').setAttribute('aria-pressed',paths.visible=!paths.visible)}
  document.addEventListener('keydown',e=>{if(e.key==='Escape')select(-1)})
  function zoom(factor){goal=T.MathUtils.clamp(goal*factor,selected<0?10:bodies[selected].r*1.8,home()*2)}
  stage.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))},{passive:false})
  const pointers=new Map(),ray=new T.Raycaster()
  let moved=0
  const gap=()=>{const [a,b]=pointers.values();return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))}
  stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);moved=pointers.size>1?10:0}
  stage.onpointermove=e=>{
    const old=pointers.get(e.pointerId)
    if(!old)return
    if(pointers.size>1){const before=gap();pointers.set(e.pointerId,e);zoom(before/gap());return}
    const dx=e.clientX-old.clientX,dy=e.clientY-old.clientY
    moved+=Math.hypot(dx,dy);yaw-=dx*.006;pitch=T.MathUtils.clamp(pitch+dy*.006,-1.5,1.5)
    pointers.set(e.pointerId,e)
  }
  stage.onpointercancel=e=>pointers.delete(e.pointerId)
  stage.onpointerup=e=>{
    pointers.delete(e.pointerId)
    if(moved>5||pointers.size)return
    const rect=stage.getBoundingClientRect()
    ray.setFromCamera({x:(e.clientX-rect.left)*2/rect.width-1,y:1-(e.clientY-rect.top)*2/rect.height},camera)
    const hit=ray.intersectObjects(bodies.map(b=>b.mesh),false)[0]
    if(hit)select(bodies.findIndex(b=>b.mesh===hit.object))
  }
  let previous=performance.now()
  function frame(now){
    const dt=Math.min(.05,(now-previous)/1000);previous=now
    const advance=paused?0:dt*speed
    days+=advance*2
    for(const [i,b] of bodies.entries()){
      const a=b.phase-(b.period?days*tau/b.period:0)
      b.group.position.set(b.d*Math.cos(a),0,b.d*Math.sin(a))
      b.mesh.rotateY(advance*.085*(i===2||i===7?-1:1))
    }
    moon.position.set(1.8*Math.cos(days*.23),.1,1.8*Math.sin(days*.23))
    belt.rotation.y=days*.002
    const mix=1-Math.exp(-dt*6)
    offset.multiplyScalar(1-mix)
    center.copy(selected<0?origin:bodies[selected].group.position).add(offset)
    dist+=(goal-dist)*mix
    camera.position.setFromSphericalCoords(dist,Math.PI/2-pitch,yaw).add(center)
    camera.lookAt(center);camera.updateMatrixWorld()
    const w=stage.clientWidth,h=stage.clientHeight
    const occupied=[]
    for(const b of bodies){
      point.copy(b.group.position).project(camera)
      const x=(point.x+1)*w/2,y=(1-point.y)*h/2+b.r*h*1.24/camera.position.distanceTo(b.group.position)+5
      b.tag.hidden=selected>=0||point.z>1||point.z<0||y>h-100
      if(b.tag.hidden)continue
      const width=b===bodies[7]||b===bodies[8]?40:30
      let top=y+(b===bodies[6]?b.r*h/camera.position.distanceTo(b.group.position):0)
      for(let j=0;j<4&&occupied.some(([px,py])=>Math.abs(px-x)<width+6&&Math.abs(py-top)<18);j++)top+=18
      b.tag.hidden=top-y>54||x<16||x>w-16||top>h-110
      if(!b.tag.hidden){
        occupied.push([x,top])
        b.tag.style.left=x+'px';b.tag.style.top=top+'px'
      }
    }
    renderer.render(scene,camera)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
})()


