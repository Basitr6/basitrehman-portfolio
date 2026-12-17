(() => {
  'use strict'
  const get = selector => document.querySelector(selector)
  function choice(key, change) {
    const options = [...document.querySelectorAll('[data-'+key+']')]
    for (const b of options) b.addEventListener('click', () => {
      for (const o of options) o.setAttribute('aria-pressed',String(b===o))
      change(b.dataset[key])
    })
  }

  // A four-space, single-cycle explanation, separate from the study data.
  const slider = get('#spaces'), run = get('#run-sim')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const start = [205,146,87,28]
  const colours = ['#ff9c38','#eaf0f4','#689fea','#cdddea']
  const car = (x,c) => '<use href="#sedan" x="'+x+'" y="192" color="'+c+'"/>'
  const count = n => n+' '+(n===1 ? 'car' : 'cars')
  let policy = 'check', frame = 0
  function light(green) {
    get('#near-red').setAttribute('fill',green?'#586272':'#fc796a')
    get('#near-green').setAttribute('fill',green?'#61e1aa':'#586272')
  }
  function describe(head, line){
    get('#outcome').textContent = head
    get('#explain').textContent = line
  }
  function reset() {
    cancelAnimationFrame(frame)
    const spaces=Number(slider.value)
    get('#space-value').textContent=spaces
    get('#parked').innerHTML = Array.from({length:4-spaces},(_,i)=>car(647-64*i,['#e1e8f1','#88c9bd','#f3ce89','#b4c9ef'][i])).join('')
    get('#arrivals').innerHTML = start.map((x,i)=>car(x,colours[i])).join('')
    light(false)
    run.disabled=false
    run.textContent='Run cycle'
    describe(spaces+' open '+(spaces===1?'space':'spaces'),policy==='check'?
      'The first signal will only release cars that fit on the next block.' :
      'The first signal will release three cars, even if the block is full.')
  }
  function cycle(){
    reset()
    const spaces=Number(slider.value)
    const released=policy==='check'?Math.min(3,spaces):3
    const blocked=Math.max(0,released-spaces)
    const destinations=start.map((x,i)=>i>=released ? start[i-released] :
      i<spaces ? 455+64*(spaces-1-i) : 389-61*(i-spaces))
    const vehicles=[...get('#arrivals').children]
    light(released>0)
    run.disabled=true
    describe(released?'Green light':'Holding at red',released?'The second light is still red.':'The next block is full.')
    const began=performance.now()
    function draw(time){
      const elapsed=reduce.matches || !released ? 5000 : time-began
      let finished=true
      vehicles.forEach((v,i)=>{
        const p=Math.max(0,Math.min(1,(elapsed-i*180)/1740))
        v.setAttribute('x',start[i]+(destinations[i]-start[i])*(1-Math.cos(Math.PI*p))/2)
        if (p<1) finished=false
      })
      if (!finished) {frame=requestAnimationFrame(draw);return}
      run.disabled=false
      run.textContent='Replay'
      light(false)
      describe(blocked ? 'Intersection blocked' : 'Intersection clear',
        blocked ? count(blocked)+(blocked===1?' is':' are')+' stuck in the intersection. Try checking for space first.' :
        !released ? 'All four cars wait before the stop line because the next block is full.' :
        count(released)+(released===1?' has':' have')+' crossed. '+count(4-released)+(4-released===1?' remains':' remain')+' at the first light.')
    }
    frame=requestAnimationFrame(draw)
  }
  slider.addEventListener('input',reset)
  choice('policy',v=>{policy=v;reset()})
  run.addEventListener('click',cycle)
  get('#reset-sim').addEventListener('click',()=>{slider.value='2';get('[data-policy="check"]').click()})
  reset()

  const series = [
    {values:[263.53,225.10,221.08],unit:'s',note:'Mean time per completed trip. PCASP saved 42.45 seconds compared with fixed timing.'},
    {values:[236.33,110.33,119.00],unit:'vehicles',note:'Average of the peak upstream queue in each run. Reactive control kept this queue shortest.'},
    {values:[3518.33,3526.33,3556.67],unit:'trips',note:'Average completed trips per run. PCASP completed about 30 more trips than reactive control.'}
  ]
  function plot(n) {
    const {values,unit,note}=series[n]
    const max=Math.max(...values)
    get('#policy-plot').innerHTML=values.map((v,i)=>
      '<div><div><span>'+['Fixed timing','Reactive control','PCASP (ours)'][i]+'</span><strong>'+v.toFixed(2)+' '+unit+'</strong></div><div class="result-line"><span style="width:'+v/max*100+'%"></span></div></div>'
    ).join('')
    get('#policy-note').textContent=note
  }
  plot(0)
  choice('metric',plot)
  const parts=[
    'A camera at each model junction would provide frames for estimating vehicle counts and queues.',
    'Each Pi would process local camera data and choose a signal duration using estimates of the available space ahead.',
    'The four Raspberry Pis would exchange queue information over MQTT so a junction could account for its neighbors.',
    'The Pi would send timing instructions over a serial connection to an Arduino at the same junction.',
    'The Arduino would switch red, amber and green LEDs on the tabletop model. We plan to test a fixed-time fallback if communication fails.'
  ]
  choice('part',n=>{
    get('#hardware-note').textContent=parts[n]
    document.querySelectorAll('[data-stage]').forEach(g=>g.classList.toggle('live',g.dataset.stage===n))
  })
})()
