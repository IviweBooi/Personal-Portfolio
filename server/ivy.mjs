import {createHmac} from 'node:crypto'
import {GoogleGenAI} from '@google/genai'
import topics from '../site/ivy-topics.js'

import {facts as catalog, sources, validateReply} from './portfolio.mjs'
const safeId = id => typeof id==='string' && Object.hasOwn(catalog,id)
const response = (status, data={}) => Response.json(data,{status,headers:{
  'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',
  'Cross-Origin-Resource-Policy':'same-origin'
}})
async function readInput(req) {
  if (!req.body || Number(req.headers.get('content-length'))>512) return null
  const reader=req.body.getReader()
  let data=''
  for (;;) {
    const {value,done}=await reader.read()
    if(done) break
    if(data.length+value.length>512){void reader.cancel();return null}
    data+=new TextDecoder().decode(value)
  }
  const value=JSON.parse(data)
  if(!value || Object.keys(value).sort().join()!=='adult,labels,prior,topic') return null
  const {labels,topic,prior,adult}=value
  if(adult!==true || !Array.isArray(labels) || !labels.length || labels.length>6 ||
     !labels.every(t=>topics.labels.includes(t)) || new Set(labels).size!==labels.length ||
     ![topic,prior].every(t=>t===null||safeId(t))) return null
  return {labels:labels.sort(),topic,prior}
}

const visitorLimits = Object.freeze({daily:40, perIP:6, minute:4, gapMs:5000})
const previewLimits = Object.freeze({daily:100, perIP:100, minute:12, gapMs:1000})

// One bounded daily ledger. Each successful conditional write reserves one call,
// including failed provider requests. Never reset counters after a storage failure.
export async function reserve(store,ip,salt,now=Date.now(),limits=visitorLimits) {
  const day=Math.floor(now/86400000), minute=Math.floor(now/60000)
  const id=createHmac('sha256',salt).update(day+'|'+ip).digest('hex').slice(0,32)
  for(let attempt=0;attempt<3;attempt++) {
    const snapshot=await store.getWithMetadata('budget',{type:'json',consistency:'strong'})
    if(snapshot && (!snapshot.etag || !Number.isSafeInteger(snapshot.data?.day) || snapshot.data.day>day)) throw Error('ledger')
    const state=snapshot?.data.day===day?snapshot.data:{day,total:0,clients:{}}
    if(!Number.isSafeInteger(state.total)||!state.clients) throw Error('ledger')
    const user=state.clients[id]??{count:0}
    if(state.total>=limits.daily || user.count>=limits.perIP || user.last+limits.gapMs>now ||
      (state.minute===minute && state.burst>=limits.minute)) return false
    state.total++
    state.burst=state.minute===minute?state.burst+1:1
    state.minute=minute
    state.clients[id]={count:user.count+1,last:now}
    const result=await store.setJSON('budget',state,snapshot?{onlyIfMatch:snapshot.etag}:{onlyIfNew:true})
    if(result.modified) return true
  }
  return false
}

export async function compose(input,key) {
  const evidence=sources(input)
  if (!Object.keys(evidence).length) return []

  const ai=new GoogleGenAI({apiKey:key,vertexai:false,httpOptions:{
    baseUrl:'https://generativelanguage.googleapis.com',retryOptions:{attempts:1}
  }})
  const result=await ai.models.generateContent({
    model:'gemini-3.5-flash-lite',
    contents:JSON.stringify({...input,evidence}),
    config:{
      systemInstruction:`You are Ivy, a friendly portfolio guide. Write an original, conversational answer using ONLY the supplied evidence. The labels describe the visitor's interests. Use prior only for continuity. Refer to the engineer as he. Write one short plain-text paragraph per evidence ID, with that ID. For comparisons, contrast the examples. For follow-ups, skip the introduction. Address the specific interest first. Focus on a concrete detail that helps the visitor understand the work. Use familiar language, contractions and the source vocabulary. Don't recite the notes. For an example, try a lead-in like “I’d start with…” or “One detail I like…” and say what makes the work useful. Keep the phrasing varied. Use 1 or 2 short sentences per paragraph, under 45 words. Do not add facts, names, numbers, comparisons of quality, judgments, actions, links or advice. No markdown or questions. If the evidence is insufficient return an empty array.`,
      responseMimeType:'application/json',
      responseJsonSchema:{type:'array',maxItems:2,items:{type:'object',
        properties:{id:{type:'string',enum:Object.keys(evidence)},text:{type:'string'}},
        required:['id','text'],additionalProperties:false}},
      maxOutputTokens:256,abortSignal:AbortSignal.timeout(7000)
    }
  })
  if(result.candidates?.[0]?.finishReason!=='STOP') throw Error('incomplete')
  return JSON.parse(result.text)
}

export async function handle(req,ctx,{env,origin,store,generate=compose}) {
  if(req.method!=='POST') return response(405)
  if(req.headers.get('origin')!==origin || new URL(req.url).origin!==origin ||
     req.headers.get('sec-fetch-site')!=='same-origin' || !ctx.ip || ctx.geo?.country?.code!=='ZA') return response(403)
  if(req.headers.get('content-type')!=='application/json' || req.headers.has('content-encoding')) return response(415)
  if(env.IVY_ENABLED!=='free-only' || !env.IVY_GEMINI_KEY || !(env.IVY_RATE_SECRET?.length>=32)) return response(503)
  let input
  try{input=await readInput(req)}catch{return response(400)}
  if(!input) return response(400)
  try {
    // These values come from the server adapter, never from client flags or forwarding headers.
    const preview = origin==='http://127.0.0.1:8787' && ctx.ip==='127.0.0.1'
    const limits = preview ? previewLimits : visitorLimits
    if(!await reserve(store(),ctx.ip,env.IVY_RATE_SECRET,Date.now(),limits)) return response(429)
    const reply=validateReply(await generate(input,env.IVY_GEMINI_KEY),input)
    return reply ? response(200,reply) : response(200,{ids:[]})
  } catch {return response(503)}
}

// Compatibility with already running local launchers.
export {compose as rank}
