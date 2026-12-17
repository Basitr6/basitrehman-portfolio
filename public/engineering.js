'use strict';

(() => {
  const lab = $('#lab')
  const controls = $$('[data-demo]')
  const modes = controls.map(button => button.dataset.demo)
  function activate(mode) {
    controls.forEach(button => {
      const selected = button.dataset.demo === mode
      button.setAttribute('aria-pressed',String(selected))
      document.getElementById(button.getAttribute('aria-controls')).hidden = !selected
    })
    if (mode !== 'network') resetTrace()
    scheduleNav()
  }
  function openLab() {
    const mode = location.hash.slice(5)
    if (!modes.includes(mode)) return
    activate(mode)
    requestAnimationFrame(() => {
      $('#lab-title').focus({preventScroll:true})
      lab.scrollIntoView()
    })
  }
  for (const control of controls) control.addEventListener('click', () => {
    activate(control.dataset.demo)
    history.replaceState(null,'','#lab/' + control.dataset.demo)
  })
  document.addEventListener('click',event => {
    const link = event.target.closest('a[href^="#lab/"]')
    if (link && link.hash === location.hash && !event.defaultPrevented) openLab()
  })
  addEventListener('hashchange',openLab)
  openLab()

  // Static instruction listings use the hex words produced by assembler.py.
  // These examples model the visible result of each instruction, not its pipeline timing.
  const examples = {
    sum: [
      ['addi x1, x0, 12','00c00093',0,() => 12,'x0 is always zero. Adding 12 puts 12 in x1.'],
      ['addi x2, x0, 7','00700113',1,() => 7,'The next immediate value, 7, goes into x2.'],
      ['add x3, x1, x2','002081b3',2,v => v[0]+v[1],'The processor adds 12 and 7. The result in x3 is 19.']
    ],
    memory: [
      ['addi x1, x0, 0','00000093',0,() => 0,'Set the base address in x1 to 0.'],
      ['addi x2, x0, 15','00f00113',1,() => 15,'Load the value 15 into x2.'],
      ['sw x2, 4(x1)','0020a223',3,v => v[1],'Store x2 at address 0 + 4. Memory now holds 15 there.'],
      ['lw x3, 4(x1)','0040a183',2,v => v[3],'Read the word at address 4 into x3. Its value is 15.']
    ]
  }
  const program = $('#program'), listing = $('#program-table tbody')
  const regs = $$('.registers dd'), step = $('#step-cpu'), run = $('#run-cpu')
  let pc, state, code
  function renderProgram() {
    listing.innerHTML = code.map(([instruction,word],i) =>
      '<tr' + (i===pc ? ' aria-current="step"' : i<pc ? ' class="executed"' : '') + '><td>' +
      String(i*4).padStart(2,'0') + '</td><td>' + instruction + '</td><td>0x' + word + '</td></tr>').join('')
    regs.forEach((reg,i) => {
      reg.textContent = state[i]
      reg.parentElement.classList.toggle('written',pc>0 && i===code[pc-1][2])
    })
    const done = pc===code.length
    $('#cpu-note').textContent = pc ? (done ? 'Complete. ' : 'Step '+pc+' of '+code.length+'. ') + code[pc-1][4] :
      'Start at address 0. Step advances one instruction at a time.'
    step.textContent = done ? 'Restart' : 'Step'
    run.disabled = done
  }
  function reset() {
    pc=0
    state=[0,0,0,0]
    code=examples[program.value]
    renderProgram()
  }
  function advance() {
    const [, , destination, value]=code[pc++]
    state[destination]=value(state)
  }
  step.addEventListener('click', () => {
    if (pc===code.length) return reset()
    advance()
    renderProgram()
  })
  run.addEventListener('click', () => {
    while (pc<code.length) advance()
    step.focus({preventScroll:true})
    renderProgram()
  })
  $('#reset-cpu').addEventListener('click',reset)
  program.addEventListener('change',reset)
  reset()

  // Only the sample listing is changed. The demo never requests file access.
  const sample = [['photo.jpg','Images'],['sales.csv','Spreadsheets'],['notes.txt','Documents'],['report.pdf','Documents']]
  const organize = $('#organize'), undo = $('#undo'), preview = $('#preview')
  function showFolder(stage) {
    const sorted = stage==='sorted', initial = stage==='preview'
    $('#file-table tbody').innerHTML = sample.map(([filename,folder]) => {
      const conflict = filename==='report.pdf'
      const current = sorted && !conflict ? folder : 'Downloads'
      const action = conflict ? (initial ? 'Skip duplicate name' : 'Skipped') : initial ? 'Move to '+folder : sorted ? 'Moved' : 'Restored'
      return '<tr><td>'+filename+'</td><td>'+current+'</td><td>'+action+'</td></tr>'
    }).join('')
    $('#file-note').textContent = initial ? 'Preview ready. Three files can move. Both copies of report.pdf will stay in place.' :
      sorted ? '3 moved, 1 skipped. Undo will restore the three files that moved.' :
      '3 files restored to Downloads. The original Documents/report.pdf is untouched.'
    organize.disabled = sorted
    undo.disabled = !sorted
    preview.disabled = stage !== 'restored'
  }
  organize.addEventListener('click', () => { showFolder('sorted'); undo.focus({preventScroll:true}) })
  undo.addEventListener('click', () => { showFolder('restored'); organize.focus({preventScroll:true}) })
  preview.addEventListener('click', () => { showFolder('preview'); organize.focus({preventScroll:true}) })
  showFolder('preview')
})()
