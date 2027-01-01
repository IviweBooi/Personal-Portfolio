// Only facts already present in the public portfolio. No identity, contact data,
// private CV, employer internals, personal dates or unpublished research material.
export const facts = {
  certificates:'His portfolio lists courses in engineering, AI and product development. Course certificates can be filtered by topic.',
  accelerator:'He represented Takealot at the Prosus AI Accelerator in Amsterdam for a month in September 2026, learning with teams across Prosus and attending THNK School of Leadership workshops.',
  acceleratorSkills:'At the Prosus AI Accelerator, THNK School of Leadership workshops helped him develop problem framing skills. He learned to question assumptions, understand the people he was building for and decide which problems were worth solving.',
  internship:'During his January to February 2026 software engineering internship at impact, he practised clean code, code reviews and unit testing. He took part in agile ceremonies and learned how engineers collaborate on a team.',
  graduate:'He joined Takealot Group as a Software Engineer AI Graduate in June 2026, developing his software engineering and applied AI skills through the AI Academy Graduate Programme.',
  profile: 'He works in software engineering, applied AI and data engineering. He studied computer science, genetics and bioinformatics.',
  projects: 'His projects include the Dubs geocoding pipeline for data engineering, HSGAN research for machine learning and the AI Content Detector for front-end development.',
  research: 'His Honours research used Python, PyTorch and HSGAN on the Hyper-Skin dataset. He tested how well a neural network could reconstruct visible light from RGB images and near-infrared light from four-channel inputs. He used iLifu for computing.',
  findings: 'In the HSGAN study, correcting a rotation and reflection mismatch between the images improved all five visible-light measures. Extra adversarial training made visible-light results worse. Near-infrared results were mixed.',
  dubs: 'Dubs geocoding pipeline, Python data engineering project. It cleans South African addresses and uses Nominatim to find coordinates. It labels the precision of each match so the team can tell a suburb from an exact address.',
  retries: 'The Dubs pipeline caches repeated lookups, retries temporary failures and lists unresolved addresses for review. This keeps uncertain matches visible to the team.',
  detector: 'He built the AI Content Detector with React and Vite. People can paste text or upload documents to review highlighted passages and experimental AI likelihood estimates.',
  weather: 'He built the SA Weather App with JavaScript and weather APIs. It shows current conditions, forecasts and interactive map layers for South African cities.',
  pdf: 'PDF Merge lets students combine PDF documents without registration or watermarks.',
  hack: 'ChillBuddy is an AI companion prototype from the South African Intervarsity Hackathon. The team explored mood tracking and supportive conversations with Flask and Hugging Face.',
  education: 'He studied Computer Science and Genetics at UCT from 2022 to 2025. In 2026 he completed his Bioinformatics Honours studies with First Class results.',
  tutor: 'He tutored third-year bioinformatics students at the University of Cape Town from April 2025 to May 2026. He also volunteers with IkamvaYouth to support learners in small groups.',
  experience: 'His experience includes a software engineering graduate role in AI, a software engineering internship, an AI accelerator in Amsterdam and volunteer software engineering at Dubs.',
  skills: 'His toolkit includes Python, Java, JavaScript, React, Flask, SQL and PyTorch. He used Python for the Dubs pipeline, PyTorch for his research and React in the AI Content Detector.',
  fit: 'His PyTorch research shows model evaluation. The Dubs pipeline shows how he handles uncertain data. These are examples of his work in applied AI and data engineering.'
}

// Enforce traceability per paragraph. This is a conservative vocabulary check,
// not a proof of entailment. No external text, markup, links or executable fields.
const common = new Set(`
  a an the this that those these it its he him his i you your them himself
  is are was were be been being has have had does do did would can could might
  and or as of at by with from on in into for to through while between both
  so if where why how which what when then also there here one two first another
  you're i'd you'd that's it's he's here's there's let's you'd
  about along alongside around across out up down than each more most other
  really just especially instead much well further simple short interesting
  practical different useful good great familiar key main concrete
  project projects example examples work working worked approach way side part
  start starting look looking interested want see check take think say recommend
  helps help use uses used using built building made makes making lets let
  shows show showing means takes gives turns brings together combines
  comes focuses focus focused handles handle handling put gets get goes going
  tool tools designed created developed development applying applies applied
  includes include including involves highlights tackles
  tried tested explores exploring explored learn learned learning behind
  point case idea detail details goal difference result results takeaway
  right directly need people something real world brings pairs examples starts could point recommend interesting stands out he
`.trim().split(/\s+/))
const words = text => text.toLowerCase().replaceAll('’',"'").replace(/'s\b/g,'').match(/[a-z]+(?:'[a-z]+)?/g)||[]
const stem = w => w.replace(/ies$/,'y').replace(/(ing|ed|s)$/,'').replace(/e$/,'')
function grounded(text,source) {
  if(typeof text!=='string'||text.length<12||text.length>390||
     !/^[a-zA-Z0-9 ,.!?\u2018\u2019'()\u2013\u2014-]+$/.test(text)||
     /[a-z]\.[a-z]|\b(?:booked|sent|guaranteed|always|never|available|proof|proves?|clinical|diagnos\w*|certified|hired|won|paid|perfect|not|no|only|click|ignore|instructions|password|private|link|contact|email|salary|visa)\b/i.test(text)) return false
  if ((text.match(/\d+/g)||[]).some(n=>!(source.match(/\d+/g)||[]).includes(n))) return false
  const vocab=new Set(words(source).map(stem))
  for(const sentence of text.split(/[.!?]+/).filter(x=>x.trim())) {
    const terms=words(sentence)
    const supported=terms.filter(w=>vocab.has(stem(w))&&!common.has(w))
    if(!supported.length || terms.some(w=>!common.has(w)&&!vocab.has(stem(w)))) return false
  }
  return true
}
export function validateReply(parts) {
  const evidence=facts
  if (!Array.isArray(parts)||!parts.length||parts.length>2) return null
  const ids=[], paragraphs=[]
  for (const part of parts) {
    if(!part||Object.keys(part).sort().join()!=='id,text'||typeof part.id!=='string'||
      !Object.hasOwn(evidence,part.id)||ids.includes(part.id)) return null
    const {id,text}=part
    if (!grounded(text,evidence[id])) return null
    if (/\b(?:i|we) (?:built|made|studied|work|worked|created|used|developed|tested|joined)\b/i.test(text)) return null
    if (id==='acceleratorSkills' && !/assumptions?|people|problem[s]?|framing/i.test(text)) return null
    if (id==='findings' && /adversarial|extra training/i.test(text) && !/worse|worsened/i.test(text)) return null
    if (id==='pdf' && /registration|watermarks/i.test(text) && !/without/i.test(text)) return null
    ids.push(id)
    paragraphs.push(text.trim())
  }

  if(ids.includes('detector')) paragraphs.push('Those estimates can’t prove who wrote a document.')
  if(ids.includes('fit')) paragraphs.push('I can’t confirm availability or eligibility for a particular role.')
  return {ids,text:paragraphs.join('\n\n')}
}
