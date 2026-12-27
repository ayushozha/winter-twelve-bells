import {test} from 'node:test'
import assert from 'node:assert/strict'
import './movement.js'
const {sequence,directions,begin,fresh,reading,advance,pause,perfectGame,distance}=globalThis.Bells

test('twelve distinct hours, both swing directions and a final midnight',()=>{
  assert.deepEqual([...sequence].sort((a,b)=>a-b),Array.from({length:12},(_,k)=>k))
  assert.equal(sequence.at(-1),0)
  assert.equal(distance(10,1,1),3)
  assert.equal(distance(3,11,-1),4)
  assert.ok(directions.includes(-1))
})
test('all twelve centered strikes can win in both modes',()=>{
  for(const mode of [false,true]){
    const timeline=perfectGame(mode)
    assert.equal(timeline.length,13)
    assert.equal(timeline.at(-1).mode,'midnight')
    assert.equal(timeline.at(-1).perfect,12)
    assert.equal(timeline.at(-1).points,2250)
    assert.equal(timeline.at(-1).bestChain,12)
    for(let i=0;i<12;i++){
      const s=timeline[i],d=reading(s)
      assert.ok(reading(advance(s,d.due)).live)
      assert.equal(advance(s,d.due+.7*d.range/d.speed,true).outcome,'On time')
      assert.equal(advance(s,d.due-.7*d.range/d.speed,true).outcome,'On time')
    }
  }
})
test('misses spend a chance and never advance the target',()=>{
  let s=begin()
  s=advance(s,.55,true)
  assert.equal(s.outcome,'Too early')
  assert.equal(s.chances,2)
  assert.equal(s.hits,0)
  s=advance(s,9)
  assert.equal(s.outcome,'Too late')
  s=advance(s,reading(s).due+.5,true)
  assert.equal(s.mode,'lost')
  assert.equal(s.chances,0)
  assert.strictEqual(advance(s,5,true),s)
})
test('practice keeps sweeping and cannot lose lives',()=>{
  let s=begin(true)
  for(let n=0;n<20;n++)s=advance(s,.5,true)
  assert.equal(s.chances,3)
  const d=reading(s)
  assert.equal(advance(s,d.due+12/d.speed,true).hits,1)
})
test('paused, idle and ended states ignore input and invalid deltas',()=>{
  const playing=begin(),paused=pause(playing)
  for(const s of [fresh(),paused,perfectGame().at(-1)])assert.strictEqual(advance(s,9,true),s)
  assert.equal(pause(paused).mode,'play')
  for(const v of [NaN,Infinity,-.2])assert.strictEqual(advance(playing,v,true),playing)
  assert.equal(advance(playing,.1,true).strikes,0)
})
test('a strike is independent of render frequency',()=>{
  for(const rate of [24,30,60,120,144]){
    let s=begin()
    const due=reading(s).due
    for(let j=0;j<Math.floor(due*rate);j++)s=advance(s,1/rate)
    s=advance(s,due-s.age,true)
    assert.equal(s.hits,1)
    assert.equal(s.perfect,1)
  }
})
