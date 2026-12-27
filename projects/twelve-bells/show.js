/** Twelve Bells. Rendering depends only on the supplied game state and time. */
(()=>{
const {sequence,reading}=Bells
const ivory='#fff0bd',gold='#ffca60',navy='#0d1018',red='#f74c3f'
const rad=Math.PI/6,turn=Math.PI*2
const clockPoint=(hour,r)=>[Math.sin(hour*rad)*r,-Math.cos(hour*rad)*r]
const art={
  title:[41,44,548,550],
  bell:[720,100,434,446],
  ticket:[10,813,607,227],
  needle:[859,650,154,563]
}
function sprite(g,im,name,x,y,w,h){
  const source=art[name],height=h||w*source[3]/source[2]
  g.drawImage(im,...source,x-w/2,y-height/2,w,height)
}
function text(g,t,x,y,size,color=ivory,weight=700,spacing=0){
  g.save()
  g.font=weight+' '+size+'px Theatre,Georgia,serif'
  g.textAlign='center'
  g.textBaseline='middle'
  g.letterSpacing=spacing+'px'
  g.fillStyle=color
  g.lineJoin='round'
  g.lineWidth=Math.max(3,size*.085)
  g.strokeStyle=navy
  g.strokeText(t,x,y)
  g.fillText(t,x,y)
  g.restore()
}
function glow(g,x,y,r,color,strength=1){
  const light=g.createRadialGradient(x,y,0,x,y,r)
  light.addColorStop(0,'rgba('+color+','+strength+')')
  light.addColorStop(.38,'rgba('+color+','+strength*.49+')')
  light.addColorStop(1,'rgba('+color+',0)')
  g.fillStyle=light;g.fillRect(x-r,y-r,r*2,r*2)
}
function line(g,x1,y1,x2,y2,width,color){
  g.strokeStyle=color;g.lineWidth=width
  g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()
}
function star(g,x,y,r,color=gold){
  g.beginPath()
  for(let j=0;j<8;j++){
    const k=j%2?r*.26:r
    g.lineTo(x+Math.cos(j*Math.PI/4)*k,y+Math.sin(j*Math.PI/4)*k)
  }
  g.closePath();g.fillStyle=color;g.fill()
}
function arc(g,a,b,r,width,color){
  g.strokeStyle=color;g.lineWidth=width
  g.beginPath();g.arc(0,0,r,a*rad-Math.PI/2,b*rad-Math.PI/2,b<a);g.stroke()
}
function staticFace(g,im){
  g.drawImage(im.instrument,-480,-480,960,960)
  for(let j=0;j<60;j++){
    const major=j%5===0
    line(g,...clockPoint(j/5,378),...clockPoint(j/5,major?359:365),major?5.8:2.4,gold)
  }
  for(let j=0;j<=22;j++){
    const a=-3.95+j*7.9/22
    line(g,...clockPoint(a,64),...clockPoint(a,j%2?133:158),1.25,gold)
  }
  star(g,-174,1,14);star(g,174,1,14);star(g,0,203,12)
}
function burst(g,x,y,age,amount=1){
  if(age<0||age>.65)return
  const v=age/.65
  g.save()
  g.globalAlpha*=1-v
  for(let i=0;i<26;i++){
    const a=i*2.4
    const r=(35+64*(i*13%17)/17)*(1-(1-v)**3)*amount
    star(g,x+r*Math.cos(a),y+r*Math.sin(a)+v*v*24,2+i%5,i%3?gold:ivory)
  }
  g.restore()
}
function face(g,im,s,t,{still=false,celebrate=0,cache=null}={}){
  const d=reading(s),mid=s.mode==='midnight',lost=s.mode==='lost'
  const pulse=still?.45:.45+.45*Math.sin(t*4)
  g.save()
  if(cache)g.drawImage(cache,-480,-480,960,960)
  else staticFace(g,im)
  if(!mid){
    const a=d.target-d.range,b=d.target+d.range
    arc(g,a,b,365,34,'rgba(240,151,26,.48)')
    arc(g,a,b,375,6,'#fff6b3')
    for(const h of [a,b])line(g,...clockPoint(h,343),...clockPoint(h,382),5,ivory)
  }
  for(let j=0;j<12;j++){
    const [x,y]=clockPoint(j,316)
    const rank=sequence.indexOf(j),active=rank===s.hits,lit=rank<s.hits
    const shake=!still&&rank===s.hits-1?s.age:10
    if(active||mid){
      const b=mid?.65:1
      glow(g,x,y,102+pulse*18,'255,160,31',b)
      glow(g,x,y,59,'255,237,122',b)
      g.save();g.translate(x,y)
      for(let q=0;q<36;q++){
        const a=q*turn/36
        const reach=(q%3?56:83)+pulse*8
        line(g,0,0,Math.sin(a)*reach,Math.cos(a)*reach,q%4?1:2,'#ffcf6a93')
      }
      g.restore()
    }
    g.save()
    g.translate(x,y-30)
    if(shake<.72)g.rotate(.47*Math.sin(shake*28)*Math.exp(-4*shake))
    if(lit&&!mid)g.globalAlpha=.33
    const scale=active?95+pulse*3:84
    sprite(g,im.ornaments,'bell',0,30,scale)
    g.restore()
    if(lit&&!mid)star(g,x,y,16,ivory)
    if(shake<.65)burst(g,x,y,shake)
    if(mid&&!still)burst(g,x,y,(celebrate+j*.127)%2.5)
  }
  if(s.mode==='play'&&!still){
    for(let k=1;k<=8;k++)arc(g,d.at-d.dir*k*.046,d.at-d.dir*(k-1)*.046,260,11,'rgba(239,49,30,'+(.19-.021*k)+')')
  }
  g.save();g.rotate(d.at*rad)
  g.drawImage(im.ornaments,...art.needle,-52,-318,101.2,370)
  g.restore()
  if(mid||lost||s.mode==='paused'){
    text(g,mid?'Midnight!':lost?'Time’s up':'Paused',0,93,62,ivory,760)
    text(g,s.points+' PTS',0,155,32,gold,750,4)
  }else{
    text(g,s.hits+' / 12',0,92,83,ivory,670,-1.3)
    text(g,'BELLS',0,156,34,gold,800,4)
    line(g,-146,156,-92,156,1.6,gold)
    line(g,92,156,146,156,1.6,gold)
    if(s.mode==='play'){
      if(!s.practice)for(let k=0;k<3;k++)star(g,26*(k-1),203,10,k<s.chances?ivory:'#6f4b29')
      else text(g,'PRACTICE',0,212,19,ivory,720,2)
      const outcome=s.outcome&&s.age<.68
      if(outcome)text(g,s.outcome,0,-164,35,/Too/.test(s.outcome)?'#ff957a':ivory,680)
      if(d.live)arc(g,d.target-d.range,d.target+d.range,354,6,'#fff9d7')
    }
  }
  g.restore()
}
function confetti(g,w,h,t,amount){
  const colors=['#fcca62','#d99d40','#fff7de','#fd7658']
  for(let i=0;i<amount;i++){
    const z=.54+(i*7%13)/15
    const x=w*((i*129.332%997)/997)+35*Math.sin(i+t)
    const y=((h+55)*((i*537.123%887)/887)+t*z*114)%(h+55)-25
    g.save();g.translate(x,y);g.rotate(i+t*z*2.6)
    g.fillStyle=colors[i%4];g.fillRect(-3,-5,z*(4+3*Math.sin(i+t*6)),12*z)
    g.restore()
  }
}
globalThis.BoxOffice={sprite,text,glow,star,staticFace,face,clockPoint,confetti}
})()
