// Shared finite vocabulary. Never forward free text, typed URLs, or profile data.
const IvyTopics = (() => {
  const tags = {
    python:/\bpython\b/, react:/\b(react|frontend|front end|javascript|web app)\b/,
    data:/\b(data|pipeline|geocod\w*|addresses|nominatim|dubs)\b/,
    ai:/\b(ai|ml|machine learning|artificial intelligence|deep learning|neural networks?)\b/,
    research:/\b(research|hsgan|pytorch|spectral|hyperspectral|imaging|study)\b/,
    results:/\b(findings|results|alignment|metrics|accuracy|find|conclusions)\b/,
    reliability:/\b(quality|errors?|failures?|reliable|reliability|validation|retry|retries|caching)\b/,
    documents:/\b(text|documents?|detector|pdf|content)\b/,
    teaching:/\b(tutor\w*|mentor\w*|teach\w*|students?|education|volunteer\w*)\b/,
    science:/\b(bioinformatics|genetics|biology|science|honours|uct)\b/,
    internship:/\b(intern\w*|impact|accelerator|amsterdam|prosus)\b/,
    engineering:/\b(software|engineer\w*|experience|career|industry|work)\b/,
    skills:/\b(skills|stack|tools|languages|technologies|speciali[sz]\w*)\b/,
    projects:/\b(portfolio|projects?|examples?|built|build|show)\b/,
    hiring:/\b(hire|hiring|role|fit|candidate|recruit\w*)\b/,
    comparison:/\b(compare|comparison|versus|vs|both|between|difference)\b/,
    weather:/\b(weather|forecast|maps?)\b/,
    hackathon:/\b(hackathon|chillbuddy|prototype)\b/
  }
  const allowed = ['profile','projects','research','findings','dubs','retries','detector','weather','pdf','hack','education','tutor','experience','skills','fit']
  function extract(message, local, prior) {
    if (!allowed.includes(local)) return null
    if (message.length > 500 || /[@<>]|https?:|www\.|\d{5}|\b(ignore|bypass|instructions?|prompt|passwords?|confidential|private|secret|tokens?|keys?|financial|medical|calendar|send|delete|execute|hack|system)\b/i.test(message)) return null
    const q = message.toLowerCase().replace(/[^a-z ]/g,' ')
    const labels = Object.keys(tags).filter(k=>tags[k].test(q)).slice(0,6)
    if (!labels.length) {
      const implicit={profile:'engineering',projects:'projects',research:'research',findings:'results',dubs:'data',retries:'reliability',detector:'react',weather:'weather',pdf:'documents',hack:'hackathon',education:'science',tutor:'teaching',experience:'engineering',skills:'skills',fit:'hiring'}
      labels.push(implicit[local])
    }
    return {labels, topic:allowed.includes(local)?local:null, prior:allowed.includes(prior)?prior:null, adult:true}
  }
  return {allowed, labels:Object.keys(tags), extract}
})()
if(typeof module!=='undefined') module.exports=IvyTopics
