'use strict';

const $ = (selector, base = document) => base.querySelector(selector)
const $$ = (selector, base = document) => [...base.querySelectorAll(selector)]
const icon = name => '<svg class="icon" aria-hidden="true"><use href="assets/icons.svg#' + name + '"/></svg>'
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const compact = matchMedia('(max-width:62rem)')
const nav = $('#site-nav')
const menu = $('.menu')

function toggleMenu(open) {
  nav.classList.toggle('shown', open)
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation')
  if (open) $('a', nav).focus({preventScroll:true})
}
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('shown')))
compact.addEventListener('change', () => toggleMenu(false))
document.addEventListener('click', event => {
  if (!event.target.closest('.menu') && nav.classList.contains('shown')) toggleMenu(false)
})
document.addEventListener('focusin', event => {
  if (!event.target.closest('.mast') && nav.classList.contains('shown')) toggleMenu(false)
})
const links = $$('a', nav)
const sections = [$('#home'), ...links.map(link => $(link.hash))]
let current = ''
function updateNav() {
  const edge = $('.mast').offsetHeight + Math.min(160,innerHeight*.24)
  const active = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
    ? sections.at(-1)
    : sections.filter(section => section.getBoundingClientRect().top <= edge).at(-1) || sections[0]
  if (active.id === current) return
  current = active.id
  links.forEach(link => {
    if (link.hash === '#' + current) link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  })
}
let pending = false
function scheduleNav() {
  if (pending) return
  pending = true
  requestAnimationFrame(() => { pending = false; updateNav() })
}
addEventListener('scroll',scheduleNav,{passive:true})
addEventListener('resize',scheduleNav)

const root = document.documentElement
const theme = $('.theme')
function labelButton(button, label) {
  button.title = label
  button.setAttribute('aria-label', label)
}
function themeLabel() {
  const light = root.dataset.theme !== 'dark'
  labelButton(theme, light ? 'Switch to dark mode' : 'Switch to light mode')
  $('meta[name=theme-color]').content = light ? '#fafaf7' : '#141924'
}
themeLabel()
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme !== 'dark' ? 'dark' : 'light'
  try { localStorage.setItem('basit-ink-theme', root.dataset.theme) } catch {}
  themeLabel()
})

document.addEventListener('keydown',event => {
  if (event.key === 'Escape' && nav.classList.contains('shown')) {
    toggleMenu(false)
    menu.focus()
  }
})

// Case studies keep lab designs, desktop applications and work in progress distinct.
const projects = [
  {
    id:'traffic',title:'Traffic forecasting & signal control',full:'Intelligent Traffic Congestion Prediction and Control System',
    excerpt:'Our team tested three signal policies at 16 simulated intersections. Our controller cut average trip time by 16.1% compared with fixed timing.',
    category:['Research'],tags:['Team research · in progress','PyTorch','SUMO','TraCI'],
    lead:'If a traffic light clears one queue faster, what happens to the next junction? In our three-person final-year project at COMSATS, we’re tackling that question with two separate experiments.',
    sections:[
      ['Can we predict speeds?','We trained a spatio-temporal graph convolutional network (STGCN) on readings from 325 PEMS-BAY freeway sensors. The model uses an hour of speeds and road connections to estimate the next 5, 10 and 15 minutes. We compared it with a simple forecast that repeats the last reading.'],
      ['Where the forecast falls short','Across 10,410 held-out windows, mean absolute error fell from 1.3044 to 1.1871 mph. But the hardest cases were the ones we cared most about. At 15 minutes the model caught only 200 of 3,318 newly critical sensor observations. That’s 6.03% recall. We need a better early warning before relying on it to time a light.'],
      ['How we tested the controller','We built a 4 × 4 street grid in SUMO. Each of three traffic patterns ran for an hour under three policies. One used fixed timings. Another reacted to current queues. Our controller, PCASP, also considered whether the next junction had room for more cars. For these nine runs we supplied a scheduled congestion alert at junction B1. The forecasting model ran separately.'],
      ['A faster trip can hide a longer queue','Our controller reduced mean travel time by 16.1% compared with fixed timings and 1.8% compared with reactive control. But its mean peak upstream queue was 7.9% longer than the reactive controller’s. In one run the gap reached 51 vehicles. Three runs per policy leave considerable uncertainty.'],
      ['What comes next','We want to test the controller with forecasts based on intersection data and check how long drivers wait on each approach. A Raspberry Pi and Arduino prototype with MQTT messaging is planned. The results here come from simulation.']
    ]
  },
  {
    id:'organizer',title:'Smart File Organizer',category:['Software'],
    excerpt:'A Windows utility that previews a batch of file moves, skips name conflicts and can undo the last batch.',
    repo:'smart-file-organizer',tags:['Python','Tkinter','JSON','Windows'],
    demo:['files','Try sorting a folder'],
    screenshot:'smart-file-organizer',alt:'Desktop window with a folder selector, file preview and controls for organizing files.',caption:'The Windows interface',
    lead:'Suppose you have a report.pdf in Downloads and another in Documents. Both files matter. I wanted sorting a folder to feel safe even when several names collide.',
    sections:[
      ['Preview first','The interface and command line share the same Python file logic. Extension rules in config.json map files to eight categories, with an Others folder for unrecognised types. I can change a rule without changing the interface.'],
      ['Deciding what to skip','Before moving a file the organizer checks whether its destination path is occupied. It skips a matching name even if the contents differ. Only successful moves go into the history, with both original and destination paths.'],
      ['Testing recovery','Three unit tests cover scanning, moving and undoing. In a separate four-file example, the photo, spreadsheet and notes moved. The report stayed put. Undo restored all three moved files. Recovery can reverse the latest batch and skips a return path that has since been occupied.']
    ]
  },
  {
    id:'netsentinel',title:'NetSentinel',category:['Software','Networks'],
    excerpt:'A desktop monitor that flags unfamiliar devices and unusual address mappings, then saves the observations for review.',
    repo:'NetSentinel',demo:['monitor','Review sample alerts'],tags:['Python','Scapy','CustomTkinter','YAML','CSV'],
    lead:'A network alert is useful when I can go back and see exactly what changed. I built NetSentinel to keep a record of the address, device and time behind each flag.',
    sections:[
      ['Keeping the window responsive','I separated the Python monitoring code from the CustomTkinter dashboard. The background work can continue while the user reads the current device list.'],
      ['Two different reasons to investigate','The tool compares observed device addresses with a YAML allowlist and highlights possible ARP anomalies. An unfamiliar laptop and an unexpected IP-to-MAC association need different follow-up, so I keep the observations visible.'],
      ['What a flag means','A device can legitimately serve multiple addresses. A shared MAC address alone cannot establish spoofing. Timestamped CSV records let me compare the observation against earlier checks and the known device list before drawing a conclusion.']
    ]
  },
  {
    id:'risc-v',title:'RISC-V Processor Simulator',category:['Hardware'],
    excerpt:'I built a five-stage processor and a small assembler so I could trace a program from its first instruction to the value in a register.',
    repo:'RISC--V-Simulator-',tags:['Verilog','Python','Flask','Computer architecture'],
    demo:['cpu','Step through a program'],
    lead:'The last line of my first example adds two registers. The interesting part is that the instructions setting those registers can still be moving through the processor when the addition needs them.',
    sections:[
      ['From assembly to a register','My Python assembler supports 12 instructions, including arithmetic, loads, stores and branches. The Verilog core splits the work into fetch, decode, execute, memory access and write-back. The dashboard puts register and memory values beside the program.'],
      ['When the next instruction needs a result','The forwarding unit can pass a recent result straight to the next operation. When the arithmetic unit is busy, the control logic holds the program counter and pipeline until execution can continue.'],
      ['Two checks by hand','In source.asm, the first two instructions load 12 and 7. The final ADD should leave 19 in x3. In test.asm, a store writes 15 to address 4 and a load reads it back into x3. The lab walks through both examples using the machine words from the assembler.']
    ]
  },
  {
    id:'cisco',title:'Cisco Enterprise Network',category:['Networks'],
    excerpt:'A campus design for offices, classrooms and hostels, with separate paths for data, phones and connected devices.',
    repo:'Campus-Network-Architecture',tags:['Cisco Packet Tracer','VLANs','OSPF','ACLs','QoS'],
    demo:['network','Try a network trace'],
    screenshot:'campus-network',alt:'Simulated campus topology with core, distribution and access layers for administration, academic buildings and hostels.',caption:'My three-tier campus topology',
    lead:'A hostel laptop and an office phone share campus infrastructure but have different access needs. I designed a simulated network around those differences.',
    sections:[
      ['Dividing the campus','I sized subnets using variable-length masks. Access switches connect endpoints to their VLANs, distribution switches group the access links, and a core connects the campus. Trunks carry several VLANs over one link.'],
      ['Reachability and policy','I used inter-VLAN routing and multi-area OSPF to connect the segments. Access control lists restrict which traffic can cross them. I also configured quality of service to give voice traffic priority.'],
      ['How I follow a connection','For a device that cannot reach a service, I start with its local VLAN, follow the trunk to the gateway, then check the route and the access rule. The interactive lab illustrates how policy affects a request on a simplified network.']
    ]
  }
]

// Per-controller means across the three matched SUMO seeds from the team report.
const measurements = [
  {name:'Travel time',unit:'s',values:[263.53,225.10,221.08],note:'Trips took 42.45 seconds less on average with our controller than with fixed timings.'},
  {name:'Peak upstream queue',unit:'vehicles',values:[236.33,110.33,119],note:'Reactive control kept the peak queue shortest, averaging 8.67 fewer vehicles than ours.'},
  {name:'Completed trips',unit:'trips',values:[3518.33,3526.33,3556.67],note:'Our controller finished about 30 more trips per run than reactive control.'}
]
const policies=['Fixed timing','Reactive','PCASP (ours)']
function comparisonPlot() {
  return '<figure class="plot"><div class="plot-head"><label for="metric">Compare</label><span class="select-wrap"><select id="metric">'+measurements.map((m,i)=>'<option value="'+i+'">'+m.name+'</option>').join('')+'</select>'+icon('chevron')+'</span></div>'+
    '<div id="plot-results" aria-live="polite" aria-atomic="true"></div><figcaption>SUMO simulation · 3 runs per controller · Mean values</figcaption></figure>'
}
function drawPlot() {
  const metric=measurements[$('#metric').value]
  const maximum = Math.max(...metric.values)
  $('#plot-results').style.setProperty('--result-width', (metric.unit==='vehicles'?15:metric.unit==='trips'?13:8)+'ch')
  $('#plot-results').innerHTML=policies.map((name,i) => '<div class="measure"><span>'+name+'</span><span aria-hidden="true"><i style="width:'+100*metric.values[i]/maximum+'%"></i></span><span>'+metric.values[i].toFixed(2)+' '+metric.unit+'</span></div>').join('')+'<p>'+metric.note+'</p>'
}

function dataTable(caption,columns,rows) {
  return '<table class="results"><caption>'+caption+'</caption><thead><tr>'+columns.map(title=>'<th scope="col">'+title+'</th>').join('')+'</tr></thead><tbody>'+
    rows.map(([label,...numbers])=>'<tr><th scope="row">'+label+'</th>'+numbers.map(number=>'<td>'+number+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
}
function researchTable(index) {
  if(index===0) return dataTable('Speed forecast error · mean absolute error in mph',['Horizon','Last speed','STGCN'],[['5 min','0.9795','0.8976'],['10 min','1.3349','1.2101'],['15 min','1.5988','1.4535']])
  if(index===2) return dataTable('Simulation averages · three runs per controller',['Policy','Trip time (s)','Peak queue (vehicles)','Trips finished'],policies.map((name,i)=>[name,...measurements.map(m=>m.values[i].toFixed(2))]))
  return ''
}

const cards = $('#cards')
const filterStatus = $('#filter-status')
const filters = $$('.filters button')
const casePaths = {organizer:'smart-file-organizer', netsentinel:'netsentinel', cisco:'cisco-enterprise-network', 'risc-v':'risc-v-simulator'}
function projectRow(p,index,animate) {
  const expanded = index===0
  const study = p.id==='traffic'
  const next = study
    ? '<a class="text-link" href="traffic">Explore the full study</a>'
    : '<a class="text-link" href="#lab/'+p.demo[0]+'">'+icon('play')+p.demo[1]+'</a>'
  return `
    <article class="project-row${animate?' filtered':''}" style="--delay:${index*.045}s">
      <h3>
        <button type="button" class="project-toggle" id="toggle-${p.id}" aria-expanded="${expanded}" aria-controls="overview-${p.id}">
          <svg class="project-sketch" aria-hidden="true" focusable="false"><use href="assets/work.svg#${p.id}"/></svg>
          <span>${p.title}</span>
          ${icon('plus')}
        </button>
      </h3>
      <div class="project-info" id="overview-${p.id}" ${expanded?'':'inert'}>
        <div>
          <p>${p.excerpt}</p>
          <div class="project-actions">
            <a class="text-link case-link" href="#project/${p.id}" aria-haspopup="dialog">${study?'Compare results':'Quick view'}<span class="sr-only"> for ${p.title}</span></a>
            ${study?'':'<a class="text-link" href="'+casePaths[p.id]+'">Read case study<span class="sr-only"> for '+p.title+'</span></a>'}
            ${next}
          </div>
        </div>
      </div>
    </article>`
}

function setProjectOpen(button, open) {
  button.setAttribute('aria-expanded', String(open))
  document.getElementById(button.getAttribute('aria-controls')).toggleAttribute('inert', !open)
}

cards.addEventListener('click', event => {
  const button = event.target.closest('.project-toggle')
  if (!button) return
  const current = $('.project-toggle[aria-expanded="true"]', cards)
  if (current) setProjectOpen(current,false)
  if (current !== button) setProjectOpen(button,true)
  // Keep the active heading clear of the sticky navigation when a taller row above it folds.
  const keepVisible = () => {
    if (!button.isConnected || document.activeElement !== button) return
    if (button.getBoundingClientRect().top < $('.mast').getBoundingClientRect().bottom)
      button.scrollIntoView({block:'start'})
  }
  if (current && current !== button && (current.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING)) {
    const panel = current.closest('article').querySelector('.project-info')
    if (!reduced.matches) panel.addEventListener('transitionend',keepVisible,{once:true})
    else requestAnimationFrame(keepVisible)
  }
  scheduleNav()
})

function renderProjects(category='All',animate=false) {
  $('#work-filter').value = category
  const list = projects.filter(project => category === 'All' || project.category.includes(category))
  cards.innerHTML = list.map((p,index)=>projectRow(p,index,animate)).join('')
  if (animate) filterStatus.textContent = list.length + (list.length === 1 ? ' project' : ' projects') + ' shown. Filter ' + category + '.'
  filters.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.category === category)))
  scheduleNav()
}
$('#work-filter').addEventListener('change',event => renderProjects(event.target.value,true))
filters.forEach(button => button.addEventListener('click',() => {
  if (button.getAttribute('aria-pressed') !== 'true') renderProjects(button.dataset.category,true)
}))
renderProjects()

const dialog = $('#study')
const body = $('#study-body')
let previousFocus
function showCase(project) {
  const visual = project.screenshot
    ? `<figure><img decoding="async" src="assets/${project.id==='organizer'?'organizer-window.webp':'campus-network.png'}" alt="${project.alt}"><figcaption>${project.caption} · <a href="assets/${project.screenshot}.png" target="_blank" rel="noopener">Open full size</a></figcaption></figure>`
    : project.id==='traffic' ? comparisonPlot() : ''
  const detail = project.sections.map(([title,text],index) =>
    '<h3>'+title+'</h3><p>'+text+'</p>'+(project.id==='traffic'?researchTable(index):'')).join('')
  const demonstration = project.demo
    ? '<a class="text-link case-demo" href="#lab/'+project.demo[0]+'">'+icon('play')+project.demo[1]+'</a>'
    : project.id==='traffic'
      ? '<a class="text-link case-demo" href="assets/traffic-study.pdf" target="_blank" rel="noopener">'+icon('book')+'Research summary (PDF)</a> <a class="text-link case-demo full-study" href="traffic">Interactive study</a>'
      : ''
  body.innerHTML = `<h2 id="case-title">${project.full || project.title}</h2>
    <div class="tags">${project.tags.map(tag=>'<span>'+tag+'</span>').join('')}</div>
    <div class="case-body"><p class="case-lead">${project.lead}</p>${demonstration}${visual}${detail}</div>
    <div class="case-actions">
      ${project.repo ? `<a class="button primary" href="https://github.com/Basitr6/${project.repo}" rel="noopener noreferrer" target="_blank">${icon('github')}View repository</a>` : `<a class="button primary" href="#contact">${icon('mail')}Discuss the project</a>`}
      ${casePaths[project.id]?'<a class="text-link" href="'+casePaths[project.id]+'">Full case study</a>':''}
      <button class="text-link done">Return to portfolio</button>
    </div>`
  if (project.id==='traffic') {
    $('#metric', body).addEventListener('change',drawPlot)
    drawPlot()
  }
  $('.done',body).addEventListener('click',closeCase)
  if (!dialog.open) {
    if (!previousFocus && document.activeElement !== document.body) previousFocus = document.activeElement
    dialog.showModal()
  }
  dialog.scrollTop = 0
}
function route() {
  const match = projects.find(project => location.hash === '#project/'+project.id)
  if (match) {
    if (!dialog.open || dialog.dataset.project !== match.id) {
      dialog.dataset.project = match.id
      showCase(match)
    }
  } else if (dialog.open) {
    dialog.close()
    const trigger = previousFocus
    previousFocus = null
    if (trigger && location.hash !== '#contact' && !location.hash.startsWith('#lab/')) {
      // Browser history restoration can reset focus after the popstate event.
      requestAnimationFrame(() => {
        if (!dialog.open && (document.activeElement === document.body || document.activeElement === trigger))
          trigger.focus({preventScroll:true})
      })
    }
  }
  if (location.hash === '#contact' && !dialog.open) requestAnimationFrame(() => $('#contact').scrollIntoView())
  if (location.hash === '#cloud-learning') $('#cloud-learning').open = true
  scheduleNav()
}
function closeCase() {
  if (history.state?.caseOpened) history.back()
  else {
    const id = location.hash.slice('#project/'.length)
    const target = $$('.project-toggle',cards).find(b=>b.id==='toggle-'+id)
    history.replaceState(null,'','#projects')
    route()
    if (target && target.getAttribute('aria-expanded')==='false') target.click()
    if (target) {
      target.closest('article').scrollIntoView({block:'center'})
      target.focus({preventScroll:true})
    } else $('#projects').scrollIntoView()
  }
}
document.addEventListener('click',event => {
  const a = event.target.closest('a[href^="#project/"]')
  if (!a || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  previousFocus = a
  history.pushState({caseOpened:true},'',a.hash)
  route()
})
$('.close-case').addEventListener('click',closeCase)
dialog.addEventListener('cancel',event => {event.preventDefault(); closeCase()})
addEventListener('popstate',route)
addEventListener('hashchange',route)
route()


// A trace only animates the diagram. No network traffic is sent.
const devices = $$('.device')
const notes = [
  'The client starts the request. It checks the destination address and sends the packet to its gateway.',
  'The firewall checks the request against its rules. A denied request stops here.',
  'The router looks up the destination network and chooses the next hop.',
  'The cloud network carries the request to the subnet hosting the service.',
  'The server receives the request and can send its response back to the client.'
]
const scenario = $('#scenario')
const trace = $('#trace')
const result = $('#result')
let timer
function inspect(n) {
  devices.forEach((d,i) => d.setAttribute('aria-pressed',String(n===i)))
  $('#device-name').textContent = devices[n].textContent.trim()
  $('#device-notes').textContent = notes[n]
}
function resetTrace(n=0) {
  clearTimeout(timer)
  trace.removeAttribute('aria-disabled')
  devices.forEach(d => d.classList.remove('reached','blocked'))
  result.textContent = 'Ready to trace'
  inspect(n)
}
devices.forEach((button,n) => button.addEventListener('click',() => resetTrace(n)))
scenario.addEventListener('change',() => resetTrace())
trace.addEventListener('click',() => {
  if (trace.hasAttribute('aria-disabled')) return
  resetTrace()
  const denied = scenario.value === 'block'
  trace.setAttribute('aria-disabled','true')
  result.textContent = 'Tracing packet…'
  function step(n) {
    const device = devices[n]
    const span = device.querySelector('span')
    device.style.setProperty('--hop',Math.max(0,device.clientWidth-span.offsetWidth)+'px')
    device.classList.add('reached')
    inspect(n)
    if (denied && n === 1) {
      devices[n].classList.add('blocked')
      result.textContent = 'Blocked by firewall'
      trace.removeAttribute('aria-disabled')
    } else if (n === devices.length-1) {
      result.textContent = 'Delivered to server'
      trace.removeAttribute('aria-disabled')
    } else if (reduced.matches) step(n+1)
    else timer = setTimeout(() => step(n+1),660)
  }
  step(0)
})

// Contact and optional external reading
const email = $('.email-line a').textContent
const copy = $('#copy')
const copyResult = $('.copy-result')
let copyTimer
copy.addEventListener('click', async () => {
  clearTimeout(copyTimer)
  try {
    await navigator.clipboard.writeText(email)
    copy.innerHTML = icon('check')
    copyResult.textContent = 'Email address copied.'
  } catch {
    const range = document.createRange()
    range.selectNodeContents($('.email-line a'))
    const selection = getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    copyResult.textContent = 'Email selected. Use your device’s copy command.'
  }
  copyTimer = setTimeout(() => {
    copyResult.textContent = ''
    copy.innerHTML = icon('copy')
  },4500)
})
const form = $('#contact-form')
const message = $('textarea',form)
message.addEventListener('input',() => message.setCustomValidity(message.value.trim() ? '' : 'Please enter a message.'))
form.addEventListener('submit',event => {
  event.preventDefault()
  const data = new FormData(form)
  const name = data.get('name').trim()
  const subject = data.get('purpose') + ' from ' + name
  const timeBox = $('#meeting-attachment')
  const proposal = timeBox.hidden ? '' : '\r\n\r\n'+$('p',timeBox).textContent
  const text = data.get('message').trim() + proposal + '\r\n\r\n' + name + '\r\n' + data.get('email').trim()
  $('#mail-status').textContent = 'If no draft opens, copy my address and send your message from your email app.'
  form.dispatchEvent(new CustomEvent('draftready',{bubbles:true}))
  location.href = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text)
})
const news = $('#news')
const refresh = $('#refresh-news')
let newsRequest
async function loadNews() {
  if (refresh.disabled) return
  const status = $('p',news)
  const list = $('ul',news)
  newsRequest = new AbortController()
  const timeout = setTimeout(() => newsRequest.abort(),7000)
  status.textContent = 'Loading recent technology stories…'
  refresh.disabled = true
  try {
    const response = await fetch('https://hn.algolia.com/api/v1/search_by_date?tags=story&query=technology&hitsPerPage=6',{signal:newsRequest.signal,referrerPolicy:'no-referrer',credentials:'omit'})
    if (!response.ok) throw Error()
    const stories = (await response.json()).hits.filter(item => item.title && /^\d+$/.test(item.objectID))
    if (!stories.length) throw Error()
    list.replaceChildren(...stories.map(item => {
      const li = document.createElement('li')
      const a = document.createElement('a')
      a.href = 'https://news.ycombinator.com/item?id=' + item.objectID
      a.rel = 'noreferrer'
      a.target = '_blank'
      a.textContent = item.title
      li.append(a)
      return li
    }))
    status.textContent = 'Recent technology stories from Hacker News'
  } catch {
    status.textContent = 'The feed couldn’t refresh. You can open Hacker News directly.'
  } finally {
    clearTimeout(timeout)
    refresh.disabled = false
  }
}
$('#news-open').addEventListener('click',() => {
  news.showModal()
  if (!$('li',news)) loadNews()
})
refresh.addEventListener('click',loadNews)
$('.close-news').addEventListener('click',() => news.close())
news.addEventListener('close', () => newsRequest?.abort())
;[news,dialog].forEach(modal => modal.addEventListener('click',event => {
  if (event.target !== modal) return
  const box = modal.getBoundingClientRect()
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) {
    if (modal === dialog) closeCase()
    else news.close()
  }
}))
if ('IntersectionObserver' in window && !reduced.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue
      target.classList.add('is-visible')
      observer.unobserve(target)
    }
  },{threshold:.04})
  $$('.split>div,.lab-panel,.projects-heading').forEach(element => observer.observe(element))
}

