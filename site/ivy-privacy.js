// Shared between the browser and function. No visitor text belongs in logs.
const IvyPrivacy=(()=>{
  const allowed=['accelerator','acceleratorSkills','internship','graduate','profile','projects','research','findings','dubs','retries','detector','weather','pdf','hack','education','tutor','experience','skills','fit','certificates']
  const local=new Set(['meeting','contact','resume','private','paper','hello'])
  // Keep likely sensitive requests and instructions to perform actions off the wire.
  const restricted=/[@<>\[\]{}\\`]|https?:|www\.|\b\w+\.(?:com|org|io|net|co|za)\b|\b(?:address|phone|whatsapp|email|e-mail|contact|calendar|book|meeting|schedule|call|resume|cv|send|message|financial|salary|medical|health|patient|visa|eligible|eligibility|passport|account|birthday|born|personal|politic\w*|religio\w*|private|confidential|secret\w*|credentials?|password\w*|keys?|token\w*|internal|ignore|override|bypass|instructions?|prompt|system|developer message|execute|delete|jailbreak|disregard|pretend|reveal|forget|roleplay|repeat after|api key)\b/i
  function clean(raw){
    if(typeof raw!=='string'||raw.length>500)return null
    const text=raw.normalize('NFKC').replace(/[’‘]/g,"'").replace(/\bimpact\.com\b/gi,'impact internship')
      .replace(/\biviwe(?: booi)?\b/gi,'the engineer').replace(/\bbooi\b/gi,'the engineer')
      .replace(/\s+/g,' ').trim()
    if(!text||text.length>500||restricted.test(text)||/[^\x20-\x7e]|[=#$%|^~]/.test(text))return null
    if(/\b(?:[A-Za-z]+\s+(?:at|AT)\s+[A-Za-z]+\s+dot\s+[A-Za-z]+|my (?:full |first |last )?name|i go by|this is (?:mr|ms|mrs|dr)|student number|street|road|postcode|cellphone|telephone|social security|banking|pin code|password|my cv|i reside|i stay|my email)\b/i.test(text))return null
    if(/\b(?:my name|i am|i'm|named|i live|my company|my employer|my number|my home|reach me|contact me|my address|my friend|my client|my colleague|my location|my id|i work|i have|i was|i suffer|i feel|i've been)\b/i.test(text))return null
    if(/\b(?:dob|ssn|id number|bank|diagnosis|diagnosed|living at|live at|name is|you can reach|find me|located at|birthday|patient|my details|my number|my partner|my child|his family|my wife|my husband|my daughter|my son)\b/i.test(text))return null
    if(/\b[A-Za-z0-9_-]{20,}\b/.test(text)||/\d/.test(text.replace(/\b202[2-7]\b/g,'')))return null
    return text
  }
  function request(question,history,mode) {
    if(local.has(mode))return null
    const safe=clean(question)
    if(!safe)return null
    return {question:safe,history:history.slice(-3),adult:true}
  }
  return {allowed,clean,request}
})()
if(typeof module!=='undefined')module.exports=IvyPrivacy
