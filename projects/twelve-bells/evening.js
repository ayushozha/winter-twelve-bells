(()=>{
const {fresh,begin,advance,reading,pause}=Bells
const {face,staticFace,confetti}=BoxOffice
const $=selector=>document.querySelector(selector)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const im={}
const dial=$('#dial').getContext('2d')
const paper=$('#ribbons').getContext('2d')
const cache=document.createElement('canvas')
cache.width=cache.height=1152
const bestKey='twelveBellsScore'
let high=0
try{high=Number(localStorage.getItem(bestKey))||0}catch{}
let game=fresh(),ready=false,lastTime=0,lastDraw=0,winTime=0,nowSound=true,audio
const clock=()=>performance.now()/1000
function hit(brass=false){
  if(!nowSound||!window.AudioContext)return
  try{
    audio??=new AudioContext()
    if(audio.state==='suspended')audio.resume().catch(()=>{})
    const t=audio.currentTime
    const modes=brass?[[561,.072,1.14],[891,.037,.58],[1171,.023,.77],[1769,.02,.29],[2462,.011,.22]]:[[212,.045,.15],[445,.026,.12],[1223,.009,.062]]
    for(const [frequency,gain,tail] of modes){
      const body=audio.createOscillator(),volume=audio.createGain()
      body.frequency.value=frequency
      volume.gain.setValueAtTime(.0001,t)
      volume.gain.exponentialRampToValueAtTime(gain,t+.004)
      volume.gain.exponentialRampToValueAtTime(.0001,t+tail)
      body.connect(volume).connect(audio.destination);body.start(t);body.stop(t+tail+.01)
    }
  }catch{}
}
function paint(t){
  if(!ready)return
  dial.setTransform(1.2,0,0,1.2,576,576)
  dial.clearRect(-480,-480,960,960)
  const time=game.mode==='paused'?game.time:t
  face(dial,im,game,time,{still:reduced.matches,celebrate:t-winTime,cache})
  paper.clearRect(0,0,paper.canvas.width,paper.canvas.height)
  if(game.mode==='midnight'&&!reduced.matches)confetti(paper,paper.canvas.width,paper.canvas.height,t-winTime,95)
}
function setUI(){
  const d=reading(game)
  const {mode,practice,hits,chances,points,perfect,bestChain}=game
  const readyScreen=mode==='ready',live=mode==='play'||mode==='paused',done=mode==='midnight'
  const action={ready:'Start',play:'Strike',paused:'Resume',lost:'Retry',midnight:'Again'}[mode]
  const hour=d.target||12
  $('#strike strong').textContent=action
  $('#clock').setAttribute('aria-label',live&&mode==='play'?'Strike bell at '+hour+' o’clock':action+' challenge')
  $('#strike').disabled=$('#clock').disabled=!ready
  $('#options').hidden=live
  $('#settings').hidden=!live
  $('#result').hidden=live||readyScreen
  $('#pause').textContent=mode==='play'?'Pause':'Resume'
  const line=(a,b)=>{ $('#cue').innerHTML='<span>'+a+'</span><span class="moment">'+b+'</span>' }
  if(readyScreen)$('#cue').innerHTML='Strike when the hand<br> reaches the lit bell.'
  else if(mode==='paused')line('Clock paused','Press Resume to play.')
  else if(live)line(hour+' o’clock · '+(d.dir>0?'↻':'↺'),(practice?'Practice':chances+' '+(chances===1?'chance':'chances'))+' · '+points+' pts')
  else{
    line(done?'Happy New Year!':hits+(hits===1?' bell rung':' bells rung'),perfect+' perfect · Streak '+bestChain)
    $('#result').textContent=practice?'Practice round':'Personal best · '+high+' pts'
  }
  $('main').dataset.mode=mode
  $('#clock').dataset.hits=hits
}
function tick(t,strike=false){
  if(game.mode!=='play')return
  const old=game
  game=advance(game,Math.max(0,t-lastTime),strike)
  lastTime=t
  if(game.mode!==old.mode||game.hits!==old.hits||game.chances!==old.chances||game.strikes!==old.strikes){
    hit(game.hits>old.hits)
    if(game.mode==='midnight')winTime=t
    if(game.mode!=='play'&&!game.practice){
      high=Math.max(game.points,high)
      try{localStorage.setItem(bestKey,String(high))}catch{}
    }
    setUI()
  }
}
function toggle(){
  if(game.mode!=='play'&&game.mode!=='paused')return
  const t=clock()
  if(game.mode==='play')tick(t)
  game=pause(game)
  lastTime=t
  setUI();paint(t)
}
function perform(){
  if(!ready||$('#guide').open)return
  const t=clock()
  if(game.mode==='play')tick(t,true)
  else if(game.mode==='paused'){toggle();return}
  else{
    game=begin($('#practice').checked)
    lastTime=t
    hit();setUI()
  }
  paint(t)
}
function reset(){
  game=fresh($('#practice').checked)
  setUI();paint(clock())
}
$('#reset').onclick=reset
$('#pause').onclick=toggle
$('#strike').onclick=$('#clock').onclick=perform
$('#practice').onchange=()=>{if(game.mode==='ready')game=fresh($('#practice').checked);paint(clock())}
$('#sound').onclick=()=>{
  nowSound=!nowSound
  $('#sound').setAttribute('aria-pressed',String(nowSound))
  hit()
}
$('#help').onclick=()=>{
  if(game.mode==='play')toggle()
  $('#guide').showModal()
}
$('#back').onclick=()=>$('#guide').close()
addEventListener('keydown',e=>{
  if($('#guide').open||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
  if(e.code==='KeyP'||e.code==='Escape')toggle()
  if(e.code==='Space'){
    if(e.target===$('#practice')||e.target.closest('nav,#settings'))return
    e.preventDefault();perform()
  }
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&game.mode==='play')toggle()})
function resize(){
  paper.canvas.width=paper.canvas.clientWidth
  paper.canvas.height=paper.canvas.clientHeight
  paint(clock())
}
addEventListener('resize',resize)
function frame(){
  const t=clock()
  if(game.mode==='play'){tick(t);if(game.mode==='lost')paint(t)}
  const active=game.mode==='play'||game.mode==='midnight'
  if((active||game.mode==='ready'&&!reduced.matches)&&t-lastDraw>(active?1/88:1/25)){
    paint(t)
    lastDraw=t
  }
  requestAnimationFrame(frame)
}
Promise.all(['instrument','ornaments'].map(async name=>{
  const img=im[name]=new Image()
  img.src='assets/'+name+'.png';await img.decode()
})).then(async()=>{
  await document.fonts.ready
  const g=cache.getContext('2d')
  g.setTransform(1.2,0,0,1.2,576,576)
  staticFace(g,im)
  for(const [selector,key] of [['#title','title'],['#ticket','ticket']]){
    const canvas=$(selector)
    BoxOffice.sprite(canvas.getContext('2d'),im.ornaments,key,canvas.width/2,canvas.height/2,canvas.width,canvas.height)
  }
  ready=true;resize();setUI();requestAnimationFrame(frame)
}).catch(()=>$('#cue').textContent='Could not load the clock. Please refresh.')
})()
