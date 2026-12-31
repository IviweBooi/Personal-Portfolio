import {getStore} from '@netlify/blobs'
import {handle} from '../../server/ivy.mjs'
export const config = {
  path:'/api/ivy-chat',
  rateLimit:{windowLimit:8,windowSize:60,aggregateBy:['ip']}
}
export default (req,ctx)=>handle(req,ctx,{
  env:process.env,
  origin:'https://iviwebooi.co.za',
  store:()=>getStore({name:'ivy-usage-v1',consistency:'strong'})
})
