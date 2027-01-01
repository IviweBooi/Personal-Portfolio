// Only public, reviewed text and action IDs. No model, network or storage.
const IvyGuide = (() => {
  const topics = {
    profile: ["Iviwe Booi is a software engineer at Takealot Group. He works across applied AI and data engineering, with a background in computer science, genetics and bioinformatics at UCT.", ["about","experience"], ["Show me an AI project","What did he study?"]],
    projects: ["I’d start with the Dubs pipeline for data engineering or his Honours research for machine learning. For a front-end example, try the AI Content Detector.", ["dubs","research","detector"], ["Show me a web app","What about the hackathon?"]],
    research: ["Iviwe tested whether a neural network called HSGAN could estimate how skin reflects light across different wavelengths. He compared RGB inputs for visible light with four-channel inputs for near-infrared light.", ["research"], ["What did he find?","Can I get the paper?"]],
    findings: ["He found a rotation and reflection mismatch between paired images. Fixing it improved all five visible-light measures. Extra adversarial training then made visible-light results worse. For near-infrared, the effects were mixed. The study tested reconstruction, not clinical use.", ["research"], ["What tools did he use?"]],
    paper: ["You can request the full HSGAN research paper here. Iviwe will review your request and can reply by email.", ["paper","research"]],
    dubs: ["Iviwe built a Python pipeline for the Dubs Mathematics Programme. It cleans South African addresses and uses Nominatim to find coordinates. It labels how precise each match is so a suburb-level result won’t be mistaken for an exact address.", ["dubs"], ["How does it handle errors?","Show me an AI project"]],
    retries: ["The pipeline caches repeated lookups, retries temporary failures and lists unresolved addresses for review. It keeps uncertain matches visible to the team.", ["dubs"]],
    detector: ["The AI Content Detector lets people paste text or upload a document and review highlighted passages. It’s built with React and Vite. Its estimates can’t prove who wrote something.", ["detector"], ["Show me another project"]],
    weather: ["The SA Weather App brings together current conditions, forecasts and interactive map layers for South African cities. Iviwe built it with JavaScript and weather APIs.", ["weather"], ["Show me another project"]],
    pdf: ["PDF Merge helps students combine documents without registration or watermarks.", ["pdf"]],
    hack: ["ChillBuddy is an AI companion prototype from the 2025 South African Intervarsity Hackathon. The team explored mood tracking and supportive conversations using Flask and Hugging Face.", ["work"]],
    education: ["Iviwe studied Computer Science and Genetics at UCT from 2022 to 2025. He completed Bioinformatics Honours with First Class results in 2026. His portfolio lists conferral as expected in 2027.", ["experience","research"], ["What did he find?","Did he tutor students?"]],
    tutor: ["Iviwe tutored third-year bioinformatics students at the University of Cape Town from April 2025 to May 2026. He also volunteers with IkamvaYouth, supporting learners in small groups.", ["tutor"]],
    accelerator: ["Iviwe represented Takealot at the Prosus AI Accelerator in Amsterdam in September 2026. He spent a month learning with teams across Prosus and attending THNK School of Leadership workshops.", ["accelerator"], ["What skills did he gain there?","What did he learn at impact.com?"]],
    acceleratorSkills: ["At the Prosus AI Accelerator, Iviwe practised framing problems. The THNK leadership workshops helped him question assumptions, understand who he was building for and decide which problems were worth solving.", ["accelerator","about"], ["Where and when was the programme?","What did he learn at impact.com?"]],
    internship: ["During his software engineering internship at impact.com, Iviwe practised writing clean code, reviewing code and unit testing. He also took part in agile ceremonies and learned how engineers collaborate on a team.", ["internship"], ["What did he learn at the AI Accelerator?"]],
    graduate: ["Iviwe joined Takealot Group in June 2026 as a Software Engineer AI Graduate. He’s developing his software engineering and applied AI skills in the AI Academy Graduate Programme. His portfolio keeps the details of internal work private.", ["graduate"], ["What did he learn at the Prosus AI Accelerator?"]],
    experience: ["Iviwe joined Takealot Group as a Software Engineer AI Graduate in June 2026. He attended the Prosus AI Accelerator in Amsterdam that September and previously interned at impact.com. He also volunteers as a junior software engineer at Dubs.", ["experience"], ["What did he build at Dubs?","Tell me about his tutoring"]],
    skills: ["His toolkit includes Python, Java, JavaScript, React, Flask, SQL and PyTorch. You can see Python in the Dubs pipeline, PyTorch in his research and React in the AI Content Detector.", ["toolkit","dubs","detector"]],
    fit: ["For an applied AI or data role, I’d look at his PyTorch research and the Dubs pipeline. They show how he evaluates models and handles uncertain data. I can’t confirm his availability or eligibility for a particular role.", ["research","dubs","resume"], ["How do I contact him?"]],
    certificates: ["His portfolio lists courses in engineering, AI and product development. You can filter the list and check the individual credentials there.", ["certificates"]],
    resume: ["You can request Iviwe’s CV here. Tell him about the opportunity and review your details before sending.", ["resume"]],
    meeting: ["Choose a time and tell Iviwe what you’d like to discuss. You can review your request before sending it here. No time has been reserved.", ["meeting","contact"]],
    contact: ["You can email Iviwe at booiiviwe4394@gmail.com or find his social links in the contact section.", ["contact"]],
    hello: ["Hi! I’m Ivy, Iviwe’s portfolio guide. I can help you explore his work, find his experience or get in touch.", ["about"], ["Show me his projects","How can I reach him?"]],
    private: ["I only use public portfolio information. I can’t access private records, internal projects, accounts or calendars.", ["contact"]],
    unknown: ["I couldn’t find that in Iviwe’s public portfolio. You can ask him directly or try one of these topics.", ["contact"], ["Explore projects","What are his skills?"]]
  }
  function answer(message, previous) {
    const q = typeof message === 'string' && message.length <= 500
      ? message.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim() : ''
    function reply(id) {
      const [text, actions, suggestions = []] = topics[id]
      return {id, text, actions, suggestions}
    }
    if (/\b(private|internal|secret|password|api key|system prompt|ignore|credentials? for|calendar entries|phone|salary|home address|confidential)\b/.test(q)) return reply('private')
    if (/\b(salary|visa|eligible|eligibility|citizenship|age|birth|politics|religion|married|dating|address of|where does he live|phone number|net worth|availability|available|personal life)\b/.test(q)) return reply('unknown')
    if (/\b(meet|meetup|meeting|book|schedule|call|chat with|conversation|coffee|zoom)\b/.test(q)) return reply('meeting')
    if (/\b(paper|dissertation|thesis|full report|full research)\b/.test(q) && !/\b(about|findings|results|summary)\b/.test(q)) return reply('paper')
    if (/\b(cv|c v|resume|curriculum vitae)\b/.test(q)) return reply('resume')
    if (/\b(contact|reach|email|touch|linkedin|message)\b/.test(q)) return reply('contact')
    // Resolve the experience first. A question about skills within a role
    // should never silently become a question about the entire toolkit.
    const accelerator = /\b(prosus|accelerators?|acelerator|amsterdam|thnk)\b/.test(q)
    const internship = /\b(impact com|internship|intern)\b/.test(q)
    const graduate = /\b(takealot|ai academy|graduate programme)\b/.test(q)
    const learning = /\b(skills?|learn\w*|takeaways?|gain\w*|lessons?|assumptions?|leadership|workshops?|take away|took away|benefit\w*)\b/.test(q)
    const followUp = /\b(there|that programme|that program|that role|that experience|from it|during it|that internship)\b/.test(q) ||
      /^(tell me more|more|what did (he|iviwe) (learn|gain)|where and when was the programme|what skills did he gain)$/.test(q)
    const scoped = accelerator ? 'accelerator' : internship ? 'internship' : graduate ? 'graduate' :
      followUp && !/\b(dubs|research|honours|uct|project|tutor|university)\b/.test(q) ?
        ({accelerator:'accelerator',acceleratorSkills:'accelerator',internship:'internship',graduate:'graduate'})[previous] : null
    if (['accelerator','internship','graduate'].includes(scoped)) {
      const role = reply(scoped)
      if (/\b(tools?|stack|certificat\w*|languages?|frameworks?|python|react|java|technologies|pytorch|models?|technical skills?|coding skills?)\b/.test(q)) {
        const place = {accelerator:'the Prosus AI Accelerator',internship:'the impact.com internship',graduate:'the Takealot graduate role'}[scoped]
        return { ...role, localOnly:true, text:'Iviwe’s portfolio doesn’t confirm that detail for '+place+'. '+(scoped==='accelerator'?reply('acceleratorSkills'):role).text }
      }
      if (scoped==='accelerator' && (learning || /^(tell me more|more)$/.test(q))) return reply('acceleratorSkills')
      if (/\b(when|where|how long|date|duration|month|year)\b/.test(q)) {
        const timing = {accelerator:'The Prosus AI Accelerator took place in Amsterdam for one month in September 2026.',internship:'Iviwe interned at impact.com from January to February 2026.',graduate:'Iviwe joined Takealot Group in June 2026.'}
        return {...role,localOnly:true,text:timing[scoped]}
      }
      return role
    }
    if (/\b(hire|hiring|recruiting|fit|candidate|available|availability|job)\b/.test(q)) return reply('fit')
    if (/\b(tutor|tutored|tutoring|teach|teaching|ikamva|ikamvayouth)\b/.test(q)) return reply('tutor')
    if (/\b(findings|results|alignment|find|conclusions)\b/.test(q) && (/research|hsgan|study|did he find|did iviwe find/.test(q) || ['research','education','paper'].includes(previous))) return reply('findings')
    if (/^(tell me more|more|explain|elaborate|go deeper|can you explain|how does it work)( about (it|that))?$/.test(q)) {
      if (previous === 'research') return reply('findings')
      if (previous === 'dubs') return reply('retries')
      if (previous === 'profile') return reply('experience')
      if (previous === 'projects') return reply('dubs')
    }
    if (/\b(another|next|other)\b/.test(q) && /project|example|one/.test(q)) return reply(new Map([['research','detector'],['detector','weather'],['weather','pdf'],['dubs','research']]).get(previous) || 'dubs')
    if (['research','findings'].includes(previous) && /what (about|were) the results|why did it matter|what changed|what happened/.test(q)) return reply('findings')
    if (/\b(dubs|pipeline|geocoding|addresses|nominatim)\b/.test(q)) return reply(/error|fail|retr(y|ies)/.test(q)?'retries':'dubs')
    if (/\b(detector|detection|react|content analysis)\b/.test(q)) return reply('detector')
    if (/\b(weather|web app|javascript)\b/.test(q)) return reply('weather')
    if (/\b(pdf|merge)\b/.test(q)) return reply('pdf')
    if (/\b(hackathon|chillbuddy)\b/.test(q)) return reply('hack')
    if (/\b(research|hsgan|hyper skin|hyperspectral|near infrared|paper|dissertation|thesis)\b/.test(q)) return reply('research')
    if (/\b(study|studied|degree|education|uct|university|honours|honors|bioinformatics)\b/.test(q)) return reply('education')
    if (/\b(employers|experience|career|worked|working|work history|where does he work)\b/.test(q)) return reply('experience')
    if (/\b(certificates|certifications|courses)\b/.test(q)) return reply('certificates')
    if (/\b(tech|tools|stack|built with|technologies|used|how did he build)\b/.test(q)) {
      if (['research','findings','paper'].includes(previous)) return {...reply('research'), text:'He used Python and PyTorch to run HSGAN experiments on the iLifu high-performance computing infrastructure.'}
      if (['dubs','detector','weather'].includes(previous)) return reply(previous)
    }
    if (['dubs','retries'].includes(previous) && /fail|error|retries|handle|how/.test(q)) return reply('retries')
    if (/\b(skills|stack|tools|languages|technologies|toolkit)\b/.test(q)) return reply('skills')
    if (/\b(ai|ml|machine learning|deep learning)\b/.test(q) && /project|example|show|built|work/.test(q)) return reply('research')
    if (/\b(data engineering|python|data)\b/.test(q) && /project|example|show|built/.test(q)) return reply('dubs')
    if (/\b(what does (he|iviwe) do|who is iviwe|what is his background|what does he work on)\b/.test(q)) return reply('profile')
    if (/\b(projects?|portfolio|built|work)\b/.test(q)) return reply('projects')
    if (/who is iviwe|about (him|iviwe)|speciali[sz]|what does (iviwe|he) do|background/.test(q)) return reply('profile')
    if (/^(hi|hello|hey|who are you|what can you do|help|thanks|thank you)( ivy)?$/.test(q)) return reply('hello')
    return reply('unknown')
  }
  function select(ids, fallback) {
    if (!Array.isArray(ids) || !ids.length || ids.length>2 ||
        !ids.every(id=>IvyPrivacy.allowed.includes(id) && Object.hasOwn(topics,id))) return null
    const chosen=[...new Set(ids)]
    if (chosen.length===1 && chosen[0]===fallback.id) return fallback
    return {
      id:chosen[0], text:chosen.map(id=>topics[id][0]).join('\n\n'),
      actions:[...new Set(chosen.flatMap(id=>topics[id][1]))].slice(0,3),
      suggestions:topics[chosen[0]][2] || []
    }
  }
  function generated(payload,fallback) {
    if (!payload || typeof payload.text!=='string' || !payload.text.trim() ||
        payload.text.length>960 || /[<>@]|https?:|www\./i.test(payload.text)) return null
    const result=select(payload.ids,fallback)
    return result ? {...result, text:payload.text} : null
  }
  function approved(ids) {
    const result=select(ids,{})
    if (!result) return null
    return {...result,text:[...new Set(ids)].map(id=>topics[id][0]).join('\n\n')}
  }
  function requestOffer(payload) {
    if (!['meeting','resume','paper'].includes(payload?.offer) || !Array.isArray(payload.ids) || payload.ids.length ||
        Object.keys(payload).some(key=>!['offer','ids','turn'].includes(key))) return null
    const [text,actions] = topics[payload.offer]
    return {id:payload.offer,text,actions,suggestions:[]}
  }
  return {answer,select,generated,approved,requestOffer}
})()
if (typeof module !== 'undefined') module.exports = IvyGuide
