(() => {
  const page = document.documentElement
  const button = document.querySelector('.theme')
  function update() {
    const mode = page.dataset.theme === 'dark' ? 'light' : 'dark'
    button.title = 'Switch to ' + mode + ' mode'
    button.setAttribute('aria-label',button.title)
  }
  button.addEventListener('click', () => {
    page.dataset.theme = page.dataset.theme === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem('basit-ink-theme',page.dataset.theme) } catch {}
    update()
  })
  update()
})()

/* Drafts stay in memory and are passed only to the visitor's email handler. */
;(() => {
  const form=document.querySelector('#inquiry')
  if(!form)return
  const kind=form.elements.service, goal=form.elements.outcome
  const examples={
    automation:'I’d like to organize weekly reports by file type.',
    desktop:'Our team needs a Windows tool to preview a spreadsheet and export selected rows.',
    design:'We need a campus design that separates office and guest devices.'
  }
  function describe(){goal.placeholder=examples[kind.value]}
  kind.addEventListener('change',describe)
  document.querySelectorAll('[data-select]').forEach(a=>a.addEventListener('click',()=>{
    kind.value=a.dataset.select
    describe()
    requestAnimationFrame(()=>goal.focus({preventScroll:true}))
  }))
  goal.addEventListener('input',()=>goal.setCustomValidity(''))
  form.addEventListener('submit',e=>{
    e.preventDefault()
    if(!goal.value.trim()){
      goal.setCustomValidity('Describe the task you have in mind.')
      goal.reportValidity()
      return
    }
    const title=kind.selectedOptions[0].textContent
    const when=form.elements.when.value.trim()
    const body='Hi Basit,\r\n\r\n'+goal.value.trim()+(when?'\r\n\r\nTiming — '+when:'')
    document.querySelector('#draft-status').textContent='If no draft opens, copy your description and use the email address below.'
    form.dispatchEvent(new CustomEvent('draftready',{bubbles:true}))
    location.href=document.querySelector('#direct').href+'?subject='+encodeURIComponent('Project inquiry — '+title)+'&body='+encodeURIComponent(body)
  })
})()
