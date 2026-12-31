(() => {
const button=document.querySelector('#ivy')
const c=button.querySelector('canvas'),g=c.getContext('2d'),{sin,cos,PI}=Math
const palette=getComputedStyle(button)
const lime=palette.getPropertyValue('--lime').trim()
const ivory=palette.getPropertyValue('--text').trim()
const charcoal=palette.getPropertyValue('--bg').trim()
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let t=0,last=0,x=0,y=0,X=0,Y=0,seen=-10,paused=reduced.matches,frameId
window.addEventListener('pointermove',e=>{
 if(paused || e.pointerType==='touch') return
 const r=c.getBoundingClientRect()
 X=Math.tanh((e.clientX-r.left-r.width/2)/320)
 Y=Math.tanh((e.clientY-r.top-r.height/2)/320)
 seen=t
},{passive:true})
function oval(a,b,w,h,f){g.beginPath();g.ellipse(a,b,w,h,0,0,2*PI);g.fillStyle=f;g.fill()}
function grad(a,b,r,...colors){let f=g.createRadialGradient(a,b,0,a,b,r);colors.forEach((v,i)=>f.addColorStop(i/(colors.length-1),v));return f}
function line(a,b,u,v,d,e,w,f){g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(u,v,d,e);g.lineWidth=w;g.strokeStyle=f;g.lineCap='round';g.stroke()}
let state=[0,0,0,0,0,0]
function draw(){
let age=t,m=Number(c.dataset.mood)||[1,2,3,2,1,4,5][Math.floor(age/4)%7]
state=state.map((v,i)=>v+((m===i?1:0)-v)*(paused?1:.14))
let [,happy,listen,think,wow,sleep]=state
x+=((t-seen<2?X:.32*sin(t*1.4))-x)*.085;y+=((t-seen<2?Y:.2*cos(t*1.7))-y)*.085
let turn=x*.85+think*.38, nod=y*.8+sleep*.49-think*.4
let lift=13*sin(t*2.3)+sleep*28-wow*25-happy*13*Math.abs(sin(t*4))-30*sin(Math.min(1,age*1.6)*PI)
g.setTransform(.6,0,0,.6,180,145);g.clearRect(-300,-241,600,500)
g.save();g.translate(0,211);g.scale(1,.105);oval(0,0,185,185,grad(0,0,185,'#040503aa','#080a0622','#080a0600'));g.restore()
g.translate(9*sin(t*1.2),lift);g.rotate(.035*sin(t*2)+listen*.17-think*.14+.09*x+.13*happy*sin(age*6)*Math.exp(-age))
for(let s of [-1,1]){
g.save();g.translate(s*181+turn*9,4);g.rotate(-s*.07)
oval(0,0,44,73,grad(-14,-46,126,'#ccd3be','#636958','#25291f'))
oval(s*7,0,38,64,'#25291f')
oval(s*11,0,36,61,grad(-8,-30,95,ivory,lime,'#587732'))
oval(s*17,0,24,48,grad(-9,-30,90,'#e4ffaf',lime,'#81a94b'))
g.restore()}
oval(0,0,204,158,lime)
oval(0,0,201,155,grad(-58,-103,270,'#c4c9b9','#777e6b','#444a3c','#292d24','#687757'))
g.save();g.clip();g.translate(32*turn,11+nod*29)
oval(0,2,174,122,'#c3f36b66')
oval(0,0,174,120,grad(30,90,230,'#9cb470','#617049','#343c29'))
oval(0,0,169,115,grad(-53,-104,230,'#363b2e',charcoal,'#080a07','#1c2314'))
g.clip()
oval(-39,-97,152,56,grad(-82,-80,143,'#f1f0e816','#f1f0e800'))
g.translate(turn*16,nod*12)
let blink=1-Math.pow(Math.max(0,cos(t*2.13+1)),120)
g.shadowColor=lime;g.shadowBlur=9
let ink=lime
for(let s of [-1,1]){
let a=s*64,b=-7+think*s*7+listen*s*5
let h=(27+wow*10+listen*s*4)*(1-happy)*(1-sleep)*blink
if(h>2)oval(a,b,Math.min(16,h+3),h,ink)
let k=1-Math.min(1,h/9)
if(k>0)line(a-21*k,b+7*happy,a,b+7*happy-39*happy*blink+19*sleep,a+21*k,b+7*happy,11*k,ink)
g.shadowBlur=0
for(let i=0;i<2;i++)line(s*(93+i*12),28,s*(97+i*12),24,s*(100+i*12),21,6,lime)
g.shadowBlur=9}
if(wow>.5)oval(0,43,11,15,ink)
else if(think>.5){for(let i=-1;i<=1;i++)oval(i*19,45-5*sin(t*6-i),5,5,ink)}
else line(-18,41,0,48+22*happy-5*sleep,18,41,7,ink)
g.restore()}

function frame(now){
 if(now-last>=30){t+=Math.min(.05,(now-last)/1000);last=now;draw()}
 frameId=requestAnimationFrame(frame)
}
function update(){
 cancelAnimationFrame(frameId)
 const toggle=document.querySelector('#ivy-motion')
 toggle.title=paused?'Play animation':'Pause animation'
 toggle.setAttribute('aria-label',toggle.title)
 toggle.textContent=paused?'▷':'Ⅱ'
 if(!paused && !document.hidden) frameId=requestAnimationFrame(frame)
}
document.querySelector("#ivy-motion").onclick=()=>{paused=!paused;update()}
reduced.addEventListener('change',()=>{paused=reduced.matches;update()})
document.addEventListener('visibilitychange',update)
draw()
update()
})()
