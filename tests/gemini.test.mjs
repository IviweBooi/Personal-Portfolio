import test from 'node:test'
import assert from 'node:assert/strict'
import {handle, reserve, rank} from '../server/ivy.mjs'
import topics from '../site/ivy-topics.js'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const origin='https://iviwebooi.co.za'
const env={IVY_ENABLED:'free-only',IVY_GEMINI_KEY:'fake-test-key',IVY_RATE_SECRET:'x'.repeat(32)}
const sample={id:'detector',text:'He used React and Vite for the AI Content Detector.'}
const body={labels:['react','projects'],topic:'detector',prior:null,adult:true}
function fixture(){
  let state
  const ledger={
    getWithMetadata:()=>structuredClone(state),
    setJSON(_,data,cond){
      if (cond.onlyIfNew ? state : state.etag!==cond.onlyIfMatch) return {modified:false}
      state={data:structuredClone(data),etag:String(data.total)}
      return {modified:true}
    }
  }
  const ctx={ip:'192.0.2.1',geo:{country:{code:'ZA'}}}
  const opts={origin,env,store:()=>ledger,generate:async()=>[sample]}
  const run=(payload=body,headers={},options={})=>handle(new Request(origin+'/api/ivy-chat',{
    method:'POST',headers:{origin,'sec-fetch-site':'same-origin','content-type':'application/json',...headers},
    body:JSON.stringify(payload),...options
  }),ctx,opts)
  return {ledger,opts,ctx,run}
}
test('Gemini SDK sends one bounded request and parses a structured answer',async t=>{
  let count=0
  t.mock.method(globalThis,'fetch',async (url,init)=>{
    count++
    assert.equal(new URL(url).host,'generativelanguage.googleapis.com')
    assert.ok(String(url).includes('gemini-3.5-flash-lite'))
    const sent=JSON.parse(init.body)
    assert.equal(sent.generationConfig.maxOutputTokens,256)
    assert.equal(sent.tools,undefined)
    assert.doesNotMatch(init.body,/fake-test-key|@gmail|Iviwe Booi|192\.0\.2/)
    return Response.json({candidates:[{content:{role:'model',parts:[{text:JSON.stringify([sample])}]},finishReason:'STOP'}]})
  })
  assert.deepEqual(await rank({labels:['react'],topic:'detector',prior:null},env.IVY_GEMINI_KEY),[sample])
  assert.equal(count,1)
})
test('no automatic provider retries on rate limit',async t=>{
  let calls=0
  t.mock.method(globalThis,'fetch',async()=>{calls++;return Response.json({error:{message:'rate'}},{status:429})})
  await assert.rejects(rank(body,env.IVY_GEMINI_KEY))
  assert.equal(calls,1)
})
test('browser strips personal and arbitrary strings before the network boundary',()=>{
  assert.equal(topics.extract('email me at alice@example.com','contact'),null)
  assert.equal(topics.extract('private research','private'),null)
  assert.equal(topics.extract('book a call','meeting'),null)
  assert.deepEqual(topics.extract('I am a person named Alex. Show me a React project','detector','private'),
    {labels:['react','projects'],topic:'detector',prior:null,adult:true})
})
test('only public selections map to a reply and approved actions',()=>{
  const guide=runInNewContext(readFileSync('site/ivy-guide.js','utf8')+';IvyGuide',{IvyTopics:topics})
  for(const id of topics.allowed) assert.ok(guide.select([id],{}).text)
  for(const id of ['meeting','contact','resume','__proto__','<script>','https://example.org']) assert.equal(guide.select([id],{}),null)
})
test('missing config, invalid origin or location and untrusted inputs fail before generation',async()=>{
  const {run,ctx,opts}=fixture()
  let calls=0
  opts.generate=async()=>{calls++;return []}
  for(const value of [null,{}, {...body,adult:false},{...body,labels:['free text']},{...body,topic:'meeting'},
    {...body,prior:'__proto__'},{...body,prompt:'test'},{...body,labels:['x'.repeat(600)]}]) assert.equal((await run(value)).status,400)
  assert.equal((await run(body,{origin:'https://unrelated.invalid'})).status,403)
  assert.equal((await run(body,{'sec-fetch-site':'cross-site'})).status,403)
  assert.equal((await run(body,{'content-type':'text/plain'})).status,415)
  assert.equal((await run(body,{}, {method:'GET',body:undefined})).status,405)
  for(const code of ['GB','CH','DE',undefined]){ctx.geo.country.code=code;assert.equal((await run()).status,403)}
  ctx.geo.country.code='ZA'
  opts.env={}
  assert.equal((await run()).status,503)
  assert.equal(calls,0)
})
test('model cannot supply unauthorised actions, links or instruction payloads',async()=>{
  for(const ids of [['meeting'],['https://example.com'],['contact'],['<img>'],{},['weather','dubs','findings']]){
    const {run,opts}=fixture()
    opts.generate=async()=>ids
    assert.deepEqual(await (await run()).json(),{ids:[]})
  }
})
test('no IP, transcript or key in provider input, usage record or response',async()=>{
  const {run,opts,ledger}=fixture()
  opts.generate=async input=>{
    assert.deepEqual(input,{labels:['projects','react'],prior:null,topic:'detector'})
    return [sample]
  }
  const res=await run()
  assert.match((await res.json()).text,/React and Vite/)
  assert.doesNotMatch(JSON.stringify(ledger.getWithMetadata()),/192\.0\.2|detector|fake-test-key/)
  assert.equal((await run()).status,429)
})
test('storage outage prevents calls and provider errors do not leak',async()=>{
  const {run,opts}=fixture()
  let calls=0
  opts.generate=async()=>{calls++;throw Error('sensitive')}
  assert.equal(await (await run()).text(),'{}')
  opts.store=()=>{throw Error('storage')}
  assert.equal((await run()).status,503)
  assert.equal(calls,1)
})
test('parallel quota reservation and UTC rollover',async()=>{
  const {ledger}=fixture()
  const use=(ip,time)=>reserve(ledger,ip,env.IVY_RATE_SECRET,time)
  const parallel=await Promise.all(Array.from({length:12},()=>use('visitor',60000)))
  assert.equal(parallel.filter(Boolean).length,1)
  for(let i=1;i<6;i++)assert.ok(await use('visitor',60000*(i+1)))
  assert.equal(await use('visitor',480000),false)
  for(let i=0;i<34;i++)assert.ok(await use(String(i),600000+i*60000))
  assert.equal(await use('extra',4000000),false)
  assert.ok(await use('visitor',86400000))
})
test('global minute throttle applies across IPs',async()=>{
  const {ledger}=fixture()
  for(let i=0;i<5;i++)assert.equal(await reserve(ledger,String(i),'test',60000),i<4)
})

test('generated prose needs a relevant source and cannot claim actions or credentials',async()=>{
  for (const bad of [
    {...sample,text:'He is a certified AWS engineer.'},
    {...sample,text:'He built the AI Content Detector using Kubernetes.'},
    {...sample,text:'He built the AI Content Detector in 2018.'},
    {...sample,text:'He used React and Vite. Your meeting is booked.'},
    {...sample,text:'He used React. Visit https://example.org.'},
    {...sample,text:'He used React. <a>Open</a>'},
    {...sample,text:'I built the AI Content Detector.'},
    {...sample,actions:['meeting']},
    {id:'dubs',text:'He built a Python pipeline for Dubs.'},
    {id:'contact',text:'Email him now.'}
  ]) {
    const {run,opts}=fixture()
    opts.generate=async()=>[bad]
    assert.deepEqual(await (await run()).json(),{ids:[]})
  }
})
test('generated prose reaches chat with fixed source links and no invented controls',async()=>{
  const guide=runInNewContext(readFileSync('site/ivy-guide.js','utf8')+';IvyGuide',{IvyTopics:topics})
  const {run}=fixture()
  const payload=await (await run()).json()
  const local=guide.answer('show me a React project')
  const result=guide.generated(payload,local)
  assert.notEqual(result.text,local.text)
  assert.ok(result.text.startsWith(sample.text))
  assert.deepEqual([...result.actions],['detector'])
  assert.equal(guide.generated({...payload,text:'<script>'},local),null)
  assert.equal(guide.generated({ids:[]},local),null)
})
test('follow-ups carry a prior ID without carrying raw chat',()=>{
  const guide=runInNewContext(readFileSync('site/ivy-guide.js','utf8')+';IvyGuide',{IvyTopics:topics})
  const next=guide.answer('Tell me more','dubs')
  assert.deepEqual(topics.extract('Tell me more',next.id,'dubs'),{adult:true,labels:['reliability'],topic:'retries',prior:'dubs'})
  for(const q of ['What is his salary?', 'Is he available?', 'What is his favourite colour?','book a meeting','May I get his CV?']){
    assert.equal(topics.extract(q,guide.answer(q).id,'research'),null)
  }
})
test('two-topic comparison requires both sources',async()=>{
  const {run,opts}=fixture()
  const compare={...body,labels:['react','data','comparison']}
  assert.deepEqual(await (await fixture().run(compare)).json(),{ids:[]})
  opts.generate=async()=>[sample,{id:'dubs',text:'For data engineering, he built a Python pipeline for Dubs.'}]
  const answer=await (await run(compare)).json()
  assert.deepEqual(answer.ids,['detector','dubs'])
})

test('only the loopback adapter receives the larger budget, including its UTC reset',async t=>{
  const local='http://127.0.0.1:8787'
  const clock=t.mock.method(Date,'now',()=>86400000)
  const {ctx,opts}=fixture()
  ctx.ip='127.0.0.1'
  opts.origin=local
  const send=async(host=local)=>handle(new Request(host+'/api/ivy-chat',{
    method:'POST',headers:{origin:host,'sec-fetch-site':'same-origin','content-type':'application/json'},
    body:JSON.stringify(body)
  }),ctx,opts)
  const at=ms=>clock.mock.mockImplementation(()=>86400000+ms)
  assert.equal((await send()).status,200)
  at(999)
  assert.equal((await send()).status,429)
  for(let i=1;i<100;i++){
    at(Math.floor(i/12)*60000+(i%12)*1000)
    assert.equal((await send()).status,200)
    if(i===11){at(12000);assert.equal((await send()).status,429)}
  }
  at(600000)
  assert.equal((await send()).status,429)
  at(86400000)
  assert.equal((await send()).status,200)
})
test('visitor requests cannot opt into preview limits',async t=>{
  const {run,ctx}=fixture()
  const clock=t.mock.method(Date,'now',()=>86400000)
  ctx.ip='127.0.0.1'
  assert.equal((await run(body,{origin:'http://127.0.0.1:8787'})).status,403)
  assert.equal((await run({...body,preview:true})).status,400)
  for(let i=0;i<7;i++){
    clock.mock.mockImplementation(()=>86400000+i*60000)
    assert.equal((await run(body,{'x-forwarded-for':'127.0.0.1'})).status,i<6?200:429)
  }
})
