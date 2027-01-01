const IvyMeeting = (() => {
  const get = id => document.getElementById('ivy-' + id)
  const form = get('meeting'), fields = get('fields'), title = form.querySelector('h3')
  const back = get('back'), review = get('review'), send = get('send')
  const summary = get('summary'), result = get('result')
  const field = key => form.elements.namedItem(key)
  const live = location.origin === 'https://iviwebooi.co.za'
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const preview = live ? '' : 'Preview only. Sending is available on the live portfolio.'
  let trigger, reviewed, sending = false

  function edit() {
    reviewed = null
    title.textContent = 'Request a meeting'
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
    reviewed = null
    summary.textContent = ''
    form.hidden = true
    get('feed').hidden = get('form').hidden = false
    if (get('panel').open) trigger.focus()
  }
  function open(button) {
    trigger = button
    get('feed').hidden = get('form').hidden = true
    form.hidden = false
    get('zone').textContent = zone
    edit()
  }
  back.onclick = () => reviewed ? edit() : close()
  form.oninput = e => e.target.setCustomValidity('')
  form.onsubmit = e => {
    e.preventDefault()
    if (fields.hidden || sending || field('bot-field').value) return
    for (const key of ['name','topic']) {
      const input = field(key)
      input.value = input.value.trim()
      if (!input.reportValidity()) return
    }
    const time = field('preferred')
    const date = new Date(time.value)
    const wall = new Date(date.getTime() - date.getTimezoneOffset()*60000)
    if (!(date > new Date()) || wall.toISOString().slice(0,16) !== time.value) {
      time.setCustomValidity('Choose a valid future time in your time zone.')
      return time.reportValidity()
    }
    const format = timeZone => date.toLocaleString('en-ZA',{dateStyle:'medium',timeStyle:'short',timeZone})
    field('time-zone').value = zone
    field('utc').value = date.toISOString()
    field('south-africa').value = format('Africa/Johannesburg') + ' SAST'
    reviewed = new URLSearchParams(new FormData(form))
    reviewed.set('form-name','ivy-meeting')
    title.textContent = 'Review your request'
    summary.textContent = [
      reviewed.get('name'), reviewed.get('email'), '', reviewed.get('topic'), '',
      zone === 'Africa/Johannesburg' ? reviewed.get('south-africa') :
        format(zone) + ' · ' + zone + '\n' + reviewed.get('south-africa'),
      reviewed.get('duration')
    ].join('\n')
    fields.hidden = review.hidden = true
    summary.hidden = false
    back.textContent = 'Edit details'
    send.hidden = !live
    form.scrollTop = 0
    title.focus()
  }
  send.onclick = async () => {
    if (!live || !reviewed || sending) return
    if (Date.parse(reviewed.get('utc')) <= Date.now()) {
      edit()
      result.textContent = 'That time has passed. Please choose another.'
      return
    }
    if (!field('form-name')) {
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
      result.textContent = 'Iviwe can reply by email. Your meeting is pending until he confirms the time.'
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
