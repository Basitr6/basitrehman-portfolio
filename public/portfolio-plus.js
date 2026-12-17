(() => {
  'use strict'
  const verified = [
  {
    "repo": "NetSentinel",
    "date": "2026-02-22T09:41:43Z",
    "sha": "0925e39508702753c89e272bd1c847226369b49a"
  },
  {
    "repo": "smart-file-organizer",
    "date": "2026-08-15T12:13:28Z",
    "sha": "4a6ec7d39cb07b602aed11ba99d1ae24f033d521"
  },
  {
    "repo": "Campus-Network-Architecture",
    "date": "2026-05-22T00:05:56Z",
    "sha": "069a74dbf0523c7a81635046cefb57a7b48113bb"
  },
  {
    "repo": "RISC--V-Simulator-",
    "date": "2026-03-16T11:02:43Z",
    "sha": "e9d48e2660c168b8d55be2297a3637b00f6d0fa5"
  }
]
  const repository = 'https://github.com/Basitr6/'
  const draw = data => {
    const links=data.sort((a,b)=>b.date.localeCompare(a.date)).map(({repo,date,sha})=>{
      const item=document.createElement('li')
      const source=document.createElement('a'), revision=document.createElement('a')
      const stamp=document.createElement('time')
      source.textContent=projects.find(p=>p.repo===repo).title
      source.href=repository+repo
      stamp.dateTime=date
      stamp.textContent=new Date(date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
      revision.href=source.href+'/commit/'+sha
      revision.textContent=sha.slice(0,7)
      revision.setAttribute('aria-label','View commit '+revision.textContent+' for '+source.textContent)
      item.append(source,stamp,revision)
      return item
    })
    $('#commit-list').replaceChildren(...links)
  }
  draw(verified.slice())
  const refresh=$('#update-source'), report=$('#commit-status')
  refresh.onclick=async()=>{
    refresh.disabled=true
    report.textContent='Checking four public repositories…'
    const ctrl=new AbortController(), stop=setTimeout(()=>ctrl.abort(),9000)
    const updates=await Promise.allSettled(verified.map(async ({repo})=>{
      const r=await fetch('https://api.github.com/repos/Basitr6/'+repo+'/commits?per_page=1',{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer'})
      if(!r.ok) throw Error()
      const [item]=await r.json()
      const date=item.commit.committer.date
      if (!/^[a-f0-9]{40}$/.test(item.sha) || !Number.isFinite(Date.parse(date))) throw Error()
      return {repo,date,sha:item.sha}
    }))
    clearTimeout(stop)
    const count=updates.filter(t=>t.status==='fulfilled').length
    draw(updates.map((t,i)=>t.status==='fulfilled'?t.value:verified[i]))
    report.textContent=count===4?'Latest commits retrieved from GitHub.':
      count===0?'GitHub is unavailable. Showing the saved activity from 15 December 2026.':
      'Updated '+count+' of 4 projects. The rest use saved activity from 15 December 2026.'
    refresh.disabled=false
  }

  const events=[
    ['09:12','Office printer','Known device','The printer matches the saved device list. Its network address is consistent with the previous observation.','Keep the record as a reference for the next review.'],
    ['09:18','New laptop','Unfamiliar device','This laptop does not appear on the saved list. A new device can belong to a legitimate visitor.','Check with the device owner before updating the list.'],
    ['09:24','Address change','Mapping changed','A familiar network address now points to a different device identifier. A replacement device could explain this.','Compare the timestamp with maintenance notes and earlier records.']
  ]
  let current=0
  const reviewed=new Set()
  function review(index){
    current=index
    $$('[data-alert]').forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(current===i))
      b.classList.toggle('reviewed',reviewed.has(i))
    })
    const e=events[index]
    $('#alert-title').textContent=e[2]
    $('#alert-detail').textContent=e[3]
    $('#alert-note').textContent=e[4]
    $('#mark-reviewed').textContent=reviewed.has(index)?'Reopen for review':'Mark as reviewed'
    $('#log-count').textContent=reviewed.size+' of 3 reviewed'
  }
  $$('[data-alert]').forEach((button,index)=>button.onclick=()=>review(index))
  $('#mark-reviewed').onclick=()=>{
    if (reviewed.has(current)) reviewed.delete(current)
    else reviewed.add(current)
    review(current)
  }
  $('#reset-log').onclick=()=>{reviewed.clear();review(0)}
  $('#export-log').onclick=()=>{
    const rows=['Sample time,Device,Observation,Review status',...events.map((e,i)=>[...e.slice(0,3),reviewed.has(i)?'Reviewed':'Open'].join(','))]
    const url=URL.createObjectURL(new Blob([rows.join('\r\n')],{type:'text/csv;charset=utf-8'}))
    const a=document.createElement('a')
    a.href=url
    a.download='NetSentinel-sample.csv'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(url),30000)
  }
  review(0)

  const briefs={
    automation:['Python automation','What do you repeat manually? What should the output look like?'],
    desktop:['a desktop utility','Who will use it? What should the tool accept and produce?'],
    design:['a network design','How many locations and devices are involved? Which groups need separate access?']
  }

  $$('[data-brief]').forEach(button=>button.onclick=()=>{
    const [title,prompt]=briefs[button.dataset.brief]
    const field=$('#contact-form textarea')
    const example='Hi Basit, I’d like to discuss '+title+'.\n\n'
    const meeting=$('#meeting-attachment')
    if(!meeting.hidden){
      meeting.hidden=true
      $('p',meeting).textContent=''
    }
    const canFill=!field.value.trim() || field.value===field.dataset.template
    if(canFill){
      field.dataset.template=example
      field.value=example
      field.dispatchEvent(new Event('input'))
    }
    $('#brief-help').hidden=false
    $('#brief-help').textContent=(canFill?'':'Your message is still here. ')+prompt
    $('#contact-form select[name=purpose]').value='Freelance project'
    location.hash='contact'
    requestAnimationFrame(()=>{
      field.focus({preventScroll:true})
      field.setSelectionRange(field.value.length,field.value.length)
      field.scrollIntoView({block:'center'})
    })
  })
  $('#contact-form select[name=purpose]').addEventListener('change', event=>{
    if(event.target.value==='Freelance project') return
    $('#brief-help').hidden=true
    const field=$('#contact-form textarea')
    if (field.value===field.dataset.template) field.value=''
  })
})()
