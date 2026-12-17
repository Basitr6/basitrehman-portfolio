// Count only named actions on the live domain. Keep drafts and contact details off the wire.
(() => {
  if(!['basitrehman.tech','www.basitrehman.tech'].includes(location.hostname))return
  if(navigator.globalPrivacyControl || navigator.doNotTrack==='1')return
  function tick(action) {
    
    fetch('/_action/'+action,{
      method:'POST', mode:'same-origin', credentials:'omit', referrerPolicy:'origin',
      keepalive:true, cache:'no-store'
    }).catch(()=>{})
  }
  const observed=[
    ['a[download][href*="basit-rehman-resume"]','download'],
    ['a[href*="basit-rehman-resume"]','resume'],
    ['[data-action="interview"]','interview'],['#suggest','propose'],
    ['[data-action="explore"]','explore'],['a[href$="services.html"],a[href="services"]','services'],
    ['a[href^="https://github.com/Basitr6"]','source'],['#run-sim','cycle'],
    ['[data-demo],a[href*="#lab/"]','demo'],['[data-brief],[data-select]','client'],
    ['a[href$="#contact"]','contact'],['a[href^="mailto:"]','email'],
    ['a[href^="https://www.linkedin.com"]','linkedin'],['#copy','copy'],
    ['a[href^="netsentinel"],a[href^="risc-v-simulator"],a[href^="smart-file-organizer"],a[href^="cisco-enterprise-network"],a[href^="traffic"]','casePage']
  ]
  document.addEventListener('click',e=>{
    if(!(e.target instanceof Element))return
    const match=observed.find(([selector])=>e.target.closest(selector))
    if(match) tick(match[1])
  },true)
  let counted=false
  document.querySelector('#journey')?.addEventListener('playing',()=>{if(!counted) tick('movie');counted=true})
  document.querySelector('#short-film')?.addEventListener('close',()=>counted=false)
  document.addEventListener('draftready',e=>tick(e.target.id==='inquiry'?'brief':'draft'))
  const study=document.querySelector('#study')
  if(study)new MutationObserver(()=>{if(study.open)tick('study')}).observe(study,{attributes:true,attributeFilter:['open']})
})()
