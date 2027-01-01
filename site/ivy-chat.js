(() => {
  const get = id => document.getElementById(id)
  const launcher = get('ivy'), face = launcher.querySelector('canvas')
  const panel = get('ivy-panel'), input = get('ivy-question'), feed = get('ivy-feed')
  const log = get('ivy-log'), options = get('ivy-options')
  const starters = ['What does Iviwe specialise in?', 'Show me an AI project', 'Explore his experience', 'Can I arrange a meeting?']
  // Only these destinations can be offered. An explicit click is always required.
  const links = {
    accelerator:['Prosus AI Accelerator','#accelerator'], internship:['impact.com internship','#internship'],
    graduate:['Takealot graduate role','#graduate'],
    about:['About Iviwe','#about'], experience:['Experience','#experience'],
    tutor:['Academic tutoring','#bioinformatics-tutor'], toolkit:['Skills','#toolkit'],
    work:['Selected work','#work'], dubs:['Dubs pipeline','#dubs'],
    research:['Research summary','research.html'], certificates:['Certificates','#certificates'],
    contact:['Contact Iviwe','#contact'], meeting:['Request a meeting'],
    resume:['Request CV'], paper:['Request full paper'], detector:['AI Content Detector',null,'[data-project="ai"]'],
    weather:['SA Weather App',null,'[data-project="weather"]'], pdf:['PDF Merge',null,'[data-project="pdf"]']
  }
  const status=get('ivy-status'), notice=get('ivy-eligibility')
  const preview=location.origin==='http://127.0.0.1:8787'
  const hosted=location.origin==='https://iviwebooi.co.za'
  get('ivy-notice').hidden=!(preview || hosted)
  let previous, pending, cooldown=0
  const history=[]
  // Show the same disclosure before the first online question on either origin.
  let localOnly=!(hosted || preview)
  function resetMode(){
    notice.hidden=localOnly
    status.textContent=localOnly?'Local portfolio guide':'AI portfolio guide'
    get('ivy-privacy').open=false
  }
  get('ivy-local').onclick=()=>{
    localOnly=true
    history.length=0
    resetMode()
    input.focus()
  }
  function element(tag, text, className) {
    const node = document.createElement(tag)
    node.textContent = text
    if (className) node.className = className
    return node
  }
  function mood(value) { face.dataset.mood = value }
  function prompts(items) {
    options.replaceChildren()
    for (const item of items) {
      const button = element('button',item)
      button.onclick = () => ask(item)
      options.append(button)
    }
  }
  function clearChat() {
    pending?.abort()
    history.length=0
    resetMode()
    pending = previous = undefined
    input.value = ''
    const intro = element('div','')
    intro.append(element('p','Hey, I’m Ivy.','ivy-welcome'), element('p','I’m Iviwe’s portfolio guide. I can walk you through his projects, explain his research or help you get in touch.'))
    log.replaceChildren(intro)
    prompts(starters)
    mood(1)
    feed.scrollTop = 0
  }
  function action(id) {
    const [label, href, selector] = links[id]
    const control = element(href ? 'a' : 'button', label + ' ↗')
    if (href) control.href = href
    control.onclick = () => {
      if (['meeting','resume','paper'].includes(id)) return IvyRequest.open(control,id)
      panel.close()
      if (selector) document.querySelector(selector).click()
    }
    return control
  }
  async function ask(raw) {
    const question = raw.trim()
    if (!question || pending) return
    let result = IvyGuide.answer(question, previous)
    let source='Local guide'
    input.value = ''
    input.focus({preventScroll:true})
    prompts([])
    const reply = element('div','Looking that up…')
    log.append(element('p',question,'ivy-visitor'),reply)
    mood(3)
    feed.scrollTop = feed.scrollHeight
    get('ivy-privacy').open=false
    while(history.length && history[0].time < Date.now()-1800000) history.shift()
    const request = new AbortController()
    pending=request
    const intent = !localOnly && IvyPrivacy.request(question,history,result.id)
    if(intent) notice.hidden=true
    if(!intent && !localOnly && !notice.hidden) feed.scrollTop=0
    if (intent && Date.now()>=cooldown) {
      status.textContent='Gemini is writing…'
      const timer=setTimeout(()=>request.abort(),8500)
      try {
        const res=await fetch('/api/ivy-chat',{
          method:'POST', headers:{'Content-Type':'application/json'},
          body:JSON.stringify(intent),signal:request.signal,credentials:'omit',
          redirect:'error',referrerPolicy:'origin'
        })
        if(!res.ok) {
          if(pending!==request) return
          if(res.status===429) {cooldown=Date.now()+60000;source='Local guide · AI limit reached'}
          throw Error('Unavailable')
        }
        const payload=await res.json()
        const answer=IvyGuide.generated(payload,result)
        if(pending!==request) return
        const offer=IvyGuide.requestOffer(payload)
        const verified=offer || answer || IvyGuide.approved(payload.ids)
        const generated=answer && payload.generated===true
        if(verified) {
          result=verified
          source=offer?'Suggested by Gemini':generated?'Written by Gemini':'Portfolio source'
          if(payload.turn) {
            history.push(payload.turn)
            if(history.length>3) history.shift()
          }
        } else {
          result=IvyGuide.answer('')
          source='Local guide · No portfolio evidence'
        }
        status.textContent=(generated || offer)?'Gemini AI · Portfolio guide':'Local portfolio guide'
      } catch {
        if(pending!==request) return
        if(source==='Local guide') source='Local guide · AI unavailable'
        status.textContent=source
      } finally {clearTimeout(timer)}
    } else {
      if(intent) source='Local guide · AI paused'
      status.textContent=intent?source:'Local portfolio guide'
      await new Promise(resolve=>setTimeout(resolve,matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300))
    }
    if(pending!==request) return
    if(source.startsWith('Local guide') && result.id!=='hello') history.length=0
    {
      pending = undefined
      previous = result.id
      const row = element('div','','ivy-links')
      for (const id of result.actions) row.append(action(id))
      const label=element('small',source,'ivy-source')
      if(source==='Written by Gemini' || source==='Suggested by Gemini') label.classList.add('ivy-ai')
      reply.replaceChildren(label,element('p',result.text),row)
      prompts(result.suggestions)
      while (log.children.length > 41) log.firstElementChild.remove()
      feed.scrollTop = Math.min(feed.scrollHeight-feed.clientHeight, feed.scrollTop+reply.getBoundingClientRect().top-feed.getBoundingClientRect().top-10)
      mood(panel.open ? (input.value ? 2 : 1) : 0)
    }
  }
  launcher.setAttribute('aria-label','Ask Ivy about Iviwe')
  launcher.setAttribute('aria-haspopup','dialog')
  launcher.setAttribute('aria-controls',panel.id)
  launcher.title = 'Ask Ivy'
  launcher.onclick = () => {
    get('ivy-face').append(face)
    launcher.hidden = true
    mood(pending ? 3 : 1)
    panel.showModal()
    if (matchMedia('(pointer:fine)').matches) input.focus({preventScroll:true})
    else get('ivy-close').focus({preventScroll:true})
  }
  panel.onclose = () => {
    IvyRequest.close()
    launcher.append(face)
    launcher.hidden = false
    mood(0)
    if (!document.querySelector('dialog[open]')) launcher.focus({preventScroll:true})
  }
  panel.onclick = e => {
    const r = panel.getBoundingClientRect()
    if (e.target === panel && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) panel.close()
  }
  get('ivy-close').onclick = () => panel.close()
  get('ivy-reset').onclick = () => { IvyRequest.close(); clearChat(); input.focus() }
  get('ivy-form').onsubmit = e => { e.preventDefault(); ask(input.value) }
  input.oninput = () => { if (!pending) mood(input.value ? 2 : 1) }
  clearChat()
  mood(0)
  function showRequest(kind) {
    launcher.click()
    IvyRequest.open(input,kind)
  }
  for (const button of document.querySelectorAll('[data-resume]')) {
    button.onclick = () => showRequest('resume')
  }
  if (location.hash === '#request-paper') showRequest('paper')
})()
