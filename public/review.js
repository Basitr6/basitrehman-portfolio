'use strict';

(() => {
  const forecast = [[.9795,.8976],[1.3349,1.2101],[1.5988,1.4535]]
  const buttons = $$('.horizons button')
  function showError(index){
    buttons.forEach((b,j) => b.setAttribute('aria-pressed',String(index===j)))
    const values=forecast[index]
    $$('.forecast-row').forEach((row,i)=>{
      $('strong',row).textContent=values[i].toFixed(4)+' mph'
      $('i',row).style.width=100*values[i]/1.7+'%'
    })
    $('#forecast-result').textContent = 'At '+(index+1)*5+' minutes, our model’s error was '+((1-values[1]/values[0])*100).toFixed(1)+'% lower than the baseline.'
  }
  buttons.forEach((b,i)=>b.addEventListener('click',()=>showError(i)))
  showError(1)

  // Keep evidence attached to its original project, with the same case URLs.
  const paths = {
    software: [
      ['organizer','A reversible file operation','How the Windows app handles name conflicts, records a batch and restores the original paths. Three unit tests cover the core workflow.'],
      ['netsentinel','Monitoring without blocking the interface','How Python monitoring runs alongside a desktop dashboard, with timestamped CSV exports for review.'],
      ['risc-v','A small assembler','How a Python program translates twelve supported instructions into machine words for the processor model.']
    ],
    hardware:[
      ['risc-v','A five-stage datapath','How the Verilog model handles a result that the next instruction needs before write-back.'],
      ['#lab/cpu','Register and memory walkthrough','Step through the addition or store-and-load example, then compare all four values with the program.'],
      ['#systems','Embedded coursework','My lab work includes Arduino, RFID readers, serial communication and C/C++. The traffic project’s hardware prototype is a separate, planned stage.']
    ],
    network:[
      ['#internship','Inside my PTCL internship','A lab example from Data Centre Network Operations. I tracked a native VLAN mismatch to a trunk and documented how I verified the fix.'],
      ['cisco','Campus architecture','How I modelled segmented access, routing, voice traffic and policy across a simulated campus.'],
      ['netsentinel','A device inventory that flags changes','What the monitor records and why an unfamiliar address needs a human review.']
    ],
    data:[
      ['traffic','Prediction and control','How our final-year team tested a graph forecast on 325 sensors and compared three controllers in a separate grid simulation.'],
      ['#forecasts','Forecast errors by horizon','Compare 5, 10 and 15-minute predictions with the last observed speed. See why typical error can hide missed congestion.'],
      ['assets/traffic-study.pdf','One-page technical brief','The study design, the full comparison table and the limits of a three-seed experiment.']
    ]
  }
  const roles = $$('.roles button')
  function updateFit(key){
    roles.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fit===key)))
    const list = document.createElement('ul')
    for(const [target,title,description] of paths[key]){
      const project = projects.find(p=>p.id===target)
      const li=document.createElement('li'), l=document.createElement('a'), d=document.createElement('p')
      l.href=project?casePaths[target]:target
      if(target.endsWith('.pdf')){l.target='_blank';l.rel='noopener'}
      l.textContent=title
      d.textContent=description
      li.append(l,d)
      if(project?.repo){
        const code=document.createElement('a')
        code.className='source-link'
        code.href='https://github.com/Basitr6/'+project.repo
        code.rel='noopener noreferrer'
        code.target='_blank'
        code.setAttribute('aria-label','View source for '+project.title+' on GitHub')
        code.innerHTML=icon('github')+'View source'
        li.append(code)
      }
      list.appendChild(li)
    }
    $('#fit-proof').replaceChildren(list)
    scheduleNav()
  }
  roles.forEach(b=>b.addEventListener('click',()=>updateFit(b.dataset.fit)))
  updateFit('software')
  const revealNote=()=>{
    if(location.hash==='#internship')$('.field-note').open=true
    if(location.hash==='#systems')$('#systems').open=true
  }
  window.addEventListener('hashchange',revealNote)
  $('#fit-proof').addEventListener('click',e=>{
    const anchor=e.target.closest('a')
    if(anchor?.hash==='#internship')$('.field-note').open=true
    if(anchor?.hash==='#systems')$('#systems').open=true
  })
  revealNote()

  // Evaluate wall times using the browser's time-zone data, including date rolls,
  // daylight saving gaps and double occurrences. No availability is assumed.
  const pk='Asia/Karachi'
  const local=Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  const zone=$('#timezone'), day=$('#meet-day'), hour=$('#meet-hour')
  const attach=$('#meeting-attachment'), add=$('#suggest')
  const zones=new Set([local,'UTC',pk,'Europe/London','America/New_York','America/Los_Angeles','Europe/Berlin','Asia/Dubai','Asia/Singapore','Australia/Sydney',...(Intl.supportedValuesOf?.('timeZone')||[])])
  for(const name of zones){
    const label=name.replaceAll('_',' ')+(name===local?' (your device)':'')
    zone.add(new Option(label,name))
  }
  const summary=(date,tz)=>new Intl.DateTimeFormat('en-GB',{year:'numeric',month:'short',weekday:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:tz,timeZoneName:'short'}).format(date)
  const wallFormat=new Map()
  function wallAt(ms,tz){
    if(!wallFormat.has(tz))wallFormat.set(tz,new Intl.DateTimeFormat('en-GB',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:tz,hourCycle:'h23'}))
    const d=Object.fromEntries(wallFormat.get(tz).formatToParts(ms).map(p=>[p.type,p.value]))
    return Date.UTC(+d.year,d.month-1,+d.day,+d.hour,+d.minute)
  }
  function instantsFor(date,time,tz){
    const target=Date.parse(date+'T'+time+'Z')
    if(!Number.isFinite(target))return []
    const options=new Set()
    for(const shift of [-36,0,36]){
      const ms=target+shift*3600000
      const candidate=target-(wallAt(ms,tz)-ms)
      if(wallAt(candidate,tz)===target)options.add(candidate)
    }
    return [...options]
  }
  let currentTime
  function updateClock(){
    $('#pakistan-now').textContent='Islamabad now · '+new Intl.DateTimeFormat('en-GB',{timeZone:pk,hourCycle:'h23',weekday:'short',hour:'2-digit',minute:'2-digit'}).format(new Date())+' PKT'
  }
  function preview(){
    day.min=new Date(wallAt(Date.now(),zone.value)).toISOString().slice(0,10)
    const times=day.value&&hour.value?instantsFor(day.value,hour.value,zone.value):[]
    currentTime=times[0]
    let issue=''
    if(!day.value||!hour.value)issue='Select a date and time to compare.'
    else if(!times.length)issue='That time does not exist locally because the clocks change. Pick another time.'
    else if(times.length>1)issue='That time occurs twice locally. Pick a time outside the clock change.'
    else if(currentTime<=Date.now())issue='Choose a time in the future.'
    $('#meet-result').textContent=issue||'In Islamabad · '+summary(currentTime,pk)
    add.disabled=Boolean(issue)
  }
  const next=new Date(wallAt(Date.now(),local)+86400000)
  day.value=next.toISOString().slice(0,10)
  hour.value='10:00'
  for(const node of [zone,day,hour])node.addEventListener('input',preview)
  updateClock()
  preview()
  setInterval(()=>{updateClock();preview()},60000)
  add.addEventListener('click',()=>{
    preview()
    if(add.disabled)return
    $('p',attach).textContent='Proposed meeting · '+summary(currentTime,zone.value)+' ('+zone.value+')'+(zone.value===pk?'':' / '+summary(currentTime,pk)+' in Pakistan')+'. Please confirm if this works for you.'
    attach.dataset.time=String(currentTime)
    attach.hidden=false
    const purpose=form.elements.namedItem('purpose')
    if(!message.value.trim() || message.value===message.dataset.template){
      purpose.value='Engineering opportunity'
      message.value='Hi Basit,\n\nI’d like to arrange a conversation about an engineering opportunity. Would this time work for you?'
      message.dataset.template=message.value
      $('#brief-help').hidden=true
    }
    message.dispatchEvent(new Event('input'))
    location.hash='contact'
    form.elements.namedItem('name').focus({preventScroll:true})
  })
  $('button',attach).addEventListener('click',()=>{
    attach.hidden=true
    $('p',attach).textContent=''
    message.focus()
  })
  form.addEventListener('submit',event=>{
    if(!attach.hidden && Number(attach.dataset.time)<=Date.now()){
      event.preventDefault()
      event.stopImmediatePropagation()
      $('#mail-status').textContent='The proposed time has passed. Remove it or select a new one.'
      $('button',attach).focus()
    }
  },true)
})()
