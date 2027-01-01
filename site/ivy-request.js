const IvyRequest = (() => {
  const get = id => document.getElementById('ivy-' + id)
  const form = get('request'), fields = get('fields'), title = form.querySelector('h3')
  const back = get('back'), review = get('review'), send = get('send')
  const summary = get('summary'), result = get('result')
  const field = key => form.elements.namedItem(key)
  const live = location.origin === 'https://iviwebooi.co.za'
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const preview = live ? '' : 'Preview only. Sending is available on the live portfolio.'
  const routes = {
    meeting:{form:'ivy-meeting', title:'Request a meeting'},
    resume:{form:'ivy-cv', title:'Request Iviwe’s CV', purpose:'What opportunity do you have in mind?'},
    paper:{form:'ivy-paper', title:'Request the research paper', purpose:'How would you like to use the paper?'}
  }
  let route, trigger, reviewed, sending = false

  function edit() {
    reviewed = null
    title.textContent = route.title
    summary.hidden = send.hidden = true
    summary.textContent = ''
    fields.hidden = review.hidden = get('disclosure').hidden = false
    result.textContent = preview
    back.textContent = 'Cancel'
    form.scrollTop = 0
    title.focus()
  }
  function close() {
    if (sending || form.hidden) return
    form.reset()
    for (const el of form.querySelectorAll('input,textarea')) el.setCustomValidity('')
    reviewed = null
    summary.textContent = ''
    form.hidden = true
    get('feed').hidden = get('form').hidden = false
    if (get('panel').open) trigger.focus()
  }
  function open(button, kind) {
    if (sending || !Object.hasOwn(routes,kind)) return
    route = routes[kind]
    const meeting = kind === 'meeting'
    for (const [id,hide] of [['meeting-fields',!meeting],['document-fields',meeting]]) {
      const group = get(id)
      group.hidden = group.disabled = hide
    }
    get('purpose').textContent = route.purpose || ''
    get('disclosure').textContent = 'Sending stores your details with Netlify and emails Iviwe for follow-up. ' +
      (meeting ? 'Your time is subject to confirmation.' : 'Iviwe decides whether to share the document by email.')
    trigger = button
    get('feed').hidden = get('form').hidden = true
    form.hidden = false
    get('zone').textContent = zone
    edit()
  }
  back.onclick = () => reviewed ? edit() : close()
  form.oninput = e => e.target.setCustomValidity('')
  function meetingDetails(data) {
    const time = field('preferred')
    const date = new Date(time.value)
    const wall = new Date(date.getTime() - date.getTimezoneOffset()*60000)
    if (!(date > new Date()) || wall.toISOString().slice(0,16) !== time.value) {
      time.setCustomValidity('Choose a valid future time in your time zone.')
      time.reportValidity()
      return null
    }
    const format = timeZone => date.toLocaleString('en-ZA',{dateStyle:'medium',timeStyle:'short',timeZone})
    data.set('time-zone', zone)
    data.set('utc', date.toISOString())
    data.set('south-africa', format('Africa/Johannesburg') + ' SAST')
    return [
      data.get('topic'), '',
      zone === 'Africa/Johannesburg' ? data.get('south-africa') :
        format(zone) + ' · ' + zone + '\n' + data.get('south-africa'),
      data.get('duration')
    ]
  }
  form.onsubmit = e => {
    e.preventDefault()
    if (fields.hidden || sending || field('bot-field').value) return
    for (const key of ['name',route === routes.meeting ? 'topic' : 'message']) {
      const input = field(key)
      input.value = input.value.trim()
      if (!input.reportValidity()) return
    }
    const data = new URLSearchParams(new FormData(form))
    data.set('form-name', route.form)
    let details
    if (route === routes.meeting) {
      details = meetingDetails(data)
      if (!details) return
    } else {
      details = [data.get('company').trim(), data.get('message')].filter(Boolean)
    }
    reviewed = data
    title.textContent = 'Review your request'
    summary.textContent = [route.title, '', data.get('name'), data.get('email'), '', ...details].join('\n')
    fields.hidden = review.hidden = true
    summary.hidden = false
    back.textContent = 'Edit details'
    send.hidden = !live
    form.scrollTop = 0
    title.focus()
  }
  send.onclick = async () => {
    if (!live || !reviewed || sending) return
    if (route === routes.meeting && Date.parse(reviewed.get('utc')) <= Date.now()) {
      edit()
      result.textContent = 'That time has passed. Please choose another.'
      return
    }
    if (document.forms.namedItem(route.form)?.elements.namedItem('form-name')?.value !== route.form) {
      result.textContent = 'Requests are unavailable. Please contact Iviwe directly.'
      return
    }
    sending = back.disabled = send.disabled = get('reset').disabled = true
    result.textContent = 'Sending…'
    try {
      const response = await fetch('/', {
        method:'POST', body:reviewed, credentials:'omit', signal:AbortSignal.timeout(15000)
      })
      if (!response.ok) throw Error()
      form.reset()
      reviewed = null
      summary.textContent = ''
      summary.hidden = send.hidden = get('disclosure').hidden = true
      title.textContent = 'Request submitted'
      result.textContent = route === routes.meeting
        ? 'Iviwe can reply by email. Your meeting is pending until he confirms the time.'
        : 'Iviwe can review your request and reply to you by email.'
      back.textContent = 'Back to chat'
      title.focus()
    } catch {
      result.textContent = 'I couldn’t confirm submission. Check your connection before trying again.'
    } finally {
      sending = back.disabled = send.disabled = get('reset').disabled = false
      if (!get('panel').open) close()
    }
  }
  return {open, close}
})()
