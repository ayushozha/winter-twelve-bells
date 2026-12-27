/** A journey over a 12-hour dial. All elapsed values are in seconds. */
(()=>{
const sequence=[2,7,4,10,1,6,9,3,11,5,8,0]
const directions=[1,1,-1,1,1,1,1,-1,-1,-1,1,1]
const wrap=h=>((h%12)+12)%12
const distance=(from,to,dir)=>wrap((to-from)*dir)
const fresh=(practice=false)=>({mode:'ready',practice,hits:0,chances:3,points:0,perfect:0,chain:0,bestChain:0,time:0,age:0,outcome:'',strikes:0})
const begin=(practice=false)=>({...fresh(practice),mode:'play'})
const pause=s=>s.mode==='play'?{...s,mode:'paused'}:s.mode==='paused'?{...s,mode:'play'}:s
function reading(s){
  if(s.hits===12)return {at:0,from:0,target:0,speed:0,dir:0,delay:0,gap:0,diff:0,range:0,live:false,due:0}
  const target=sequence[s.hits],dir=directions[s.hits]
  const from=s.hits?sequence[s.hits-1]:0
  const speed=s.practice?1.5:1.95+s.hits*.145
  const range=s.practice?.62:.43-s.hits*.008
  const delay=s.hits===0?.46:.25
  const gap=distance(from,target,dir)
  const travel=Math.max(0,(s.age-delay)*speed)
  const at=wrap(from+dir*travel)
  const diff=s.practice?wrap(travel-gap+6)-6:travel-gap
  return {target,from,speed,dir,range,delay,gap,at,diff,due:delay+gap/speed,live:Math.abs(diff)<=range&&s.mode==='play'&&s.age>=delay}
}
function miss(s,why){
  const chances=s.practice?s.chances:s.chances-1
  return {...s,age:0,chain:0,chances,outcome:why,mode:chances?'play':'lost'}
}
function advance(s,dt,strike=false){
  if(s.mode!=='play'||!Number.isFinite(dt)||dt<0)return s
  const t={...s,time:s.time+dt,age:s.age+dt}
  const dial=reading(t)
  if(!s.practice&&dial.diff>dial.range)return miss(t,'Too late')
  if(!strike||t.age<dial.delay)return t
  t.strikes++
  if(!dial.live)return miss(t,dial.diff<0?'Too early':'Too late')
  const clean=Math.abs(dial.diff)<=dial.range*.37
  t.hits++
  t.perfect+=clean?1:0
  t.chain=clean?t.chain+1:0
  t.bestChain=Math.max(t.chain,t.bestChain)
  t.points+=clean?140+10*Math.min(6,t.chain):90
  t.age=0
  t.outcome=clean?'Perfect':'On time'
  if(t.hits===12)t.mode='midnight'
  return t
}
function perfectGame(practice=false){
  let state=begin(practice)
  const timeline=[state]
  for(let i=0;i<12;i++){
    const t=reading(state).due
    state=advance(state,t,true)
    timeline.push(state)
  }
  return timeline
}
globalThis.Bells={sequence,directions,fresh,begin,pause,reading,advance,perfectGame,wrap,distance}
})()
