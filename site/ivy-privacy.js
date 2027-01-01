// Browser routing and conversation limits.
const IvyPrivacy=(()=>{
  const allowed=['accelerator','acceleratorSkills','internship','graduate','profile','projects','research','findings','dubs','retries','detector','weather','pdf','hack','education','tutor','experience','skills','fit','certificates']
  const local=new Set(['contact','resume','private','paper','hello'])
  const {clean}=typeof module !== 'undefined' ? require('./ivy-screen.js') : IvyScreen
  function request(question,history,mode) {
    if(local.has(mode))return null
    const safe=clean(question)
    if(!safe)return null
    return {question:safe,history:history.slice(-3),adult:true}
  }
  return {allowed,clean,request}
})()
if(typeof module!=='undefined')module.exports=IvyPrivacy
