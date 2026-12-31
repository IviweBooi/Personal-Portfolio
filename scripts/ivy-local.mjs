import {createServer} from 'node:http'
import {readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import {extname} from 'node:path'
import {statSync} from 'node:fs'
const origin='http://127.0.0.1:8787'
const dir=new URL('../site/',import.meta.url)
const state=new URL('../.local/',import.meta.url)
mkdirSync(state,{recursive:true,mode:0o700})
const file=new URL('ivy-counter.json',state)
const temp=new URL('ivy-counter.tmp',state)
const read=()=>{
  try{return JSON.parse(readFileSync(file,'utf8'))}
  catch(e){if(e.code==='ENOENT')return null;throw e}
}
// Single loopback process. Synchronous compare-and-replace across async calls.
const ledger={
  getWithMetadata:read,
  setJSON(_,data,condition){
    const current=read()
    if(condition.onlyIfNew ? current : current?.etag!==condition.onlyIfMatch) return {modified:false}
    writeFileSync(temp,JSON.stringify({data,etag:randomBytes(16).toString('hex')}),{mode:0o600})
    renameSync(temp,file)
    return {modified:true}
  }
}
const env={IVY_ENABLED:'free-only',IVY_GEMINI_KEY:process.env.IVY_GEMINI_KEY,IVY_RATE_SECRET:'local-counter-for-loopback-only-127.0.0.1'}
delete process.env.IVY_GEMINI_KEY
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2','.ttf':'font/ttf','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon'}
createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Content-Security-Policy',"frame-ancestors 'none'; base-uri 'none'; connect-src 'self'")
  try{
    if(req.headers.host!=='127.0.0.1:8787') throw Error()
    const path=new URL(req.url,origin).pathname
    if(path==='/api/ivy-chat' && req.method==='POST'){
      const request=new Request(origin+path,{method:'POST',headers:req.headers,body:req,duplex:'half'})
      const handler=new URL('../server/ivy.mjs',import.meta.url)
      const {handle,compose}=await import(handler.href+'?version='+statSync(handler).mtimeMs)
      const generate=async(input,key)=>{
        try{return await compose(input,key.trim())}
        catch(error){
          const message=String(error.message)
          const categories=[
            [/API_KEY_INVALID|api key not valid/i,'invalid key'],[/quota|resource.exhausted/i,'quota'],
            [/not found|not supported for generate/i,'model unavailable'],[/permission|denied/i,'permission'],
            [/location|country|region/i,'region'],[/schema|response.mime|response.format/i,'schema'],
            [/timeout|aborted/i,'timeout'],[/fetch failed/i,'network'],[/incomplete/i,'unfinished'],
            [/json/i,'format'],[/billing/i,'billing']
          ]
          console.log('Gemini status',Number(error.status)||0,categories.find(([r])=>r.test(message))?.[1]||'unknown')
          throw Error('provider')
        }
      }
      const result=await handle(request,{ip:'127.0.0.1',geo:{country:{code:'ZA'}}},{origin,env,store:()=>ledger,generate})
      res.writeHead(result.status,Object.fromEntries(result.headers))
      res.end(await result.text())
      console.log('Ivy response',result.status)
      return
    }
    const name=path==='/'?'index.html':path.slice(1)
    if(req.method!=='GET'||!/^(?:assets\/)?[a-zA-Z0-9_./-]+$/.test(name)||name.includes('..')||name.startsWith('/')||!mime[extname(name)])throw Error()
    const body=readFileSync(new URL(name,dir))
    res.setHeader('Content-Type',mime[extname(name)])
    res.end(body)
  }catch{res.writeHead(404);res.end()}
}).listen(8787,'127.0.0.1',()=>console.log('Open '+origin+' and click Ivy to start chatting.'))
