(() => {
  'use strict'
  const el = selector => document.querySelector(selector)
  const movie = el('#short-film')
  const video = el('#journey')
  const art = el('#home')
  const surface = el('#signal')
  const pause = el('.freeze')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const dark = () => document.documentElement.dataset.theme === 'dark'
  let lastButton

  // Start on the user's click so browsers can play the narration without autoplay.
  const feedback = el('#film-feedback')
  const notice = el('#film-status')
  const action = el('#film-action')
  const save = el('#film-save')
  const mp4 = save.getAttribute('href')
  const mobileSource = 'assets/next-light-mobile.mp4'
  const webm = 'assets/next-light-english.webm'
  const formats = video.canPlayType('video/mp4; codecs="avc1.4D401F, mp4a.40.2"') ||
                  !video.canPlayType('video/webm; codecs="vp9, opus"')
    ? [mp4, 'compact', webm] : [webm, mp4, 'compact']
  const lightStream = matchMedia('(max-width: 46rem)').matches || navigator.connection?.saveData || /^(slow-)?2g$/.test(navigator.connection?.effectiveType || '')
  if (lightStream && formats[0]===mp4) formats.unshift(mobileSource)
  let preferred = formats[0], remaining, attempt, timer, resumeAt
  let compactURL

  function message(text = '', label = '') {
    feedback.hidden = !text
    notice.textContent = text
    action.textContent = label
    action.hidden = !label
  }

  // If streaming fails, retrieve a complete lower-bandwidth film as ordinary
  // same-origin files. The player can then seek locally without server ranges.
  async function compactFilm(signal) {
    if (compactURL) return compactURL
    const parts = await Promise.all([0,1,2,3].map(async i => {
      const r = await fetch('assets/film/light-v1-' + i + '.bin', {signal})
      if (!r.ok || r.headers.get('content-type')?.includes('text/html')) throw Error('Missing film data')
      return r.arrayBuffer()
    }))
    if (signal.aborted) return
    const file = new Blob(parts, {type:'video/mp4'})
    compactURL = URL.createObjectURL(file)
    return compactURL
  }

  function cancelAttempt() {
    clearTimeout(timer)
    attempt?.abort()
    attempt = null
  }

  async function useNext() {
    cancelAttempt()
    video.pause()
    if (!movie.open) return
    const source = remaining.shift()
    if (!source) {
      message('The film could not load. Check your connection or save the video below.', 'Retry')
      action.onclick = () => begin(resumeAt)
      return
    }
    attempt = new AbortController()
    const {signal} = attempt
    const recover = () => {
      if (signal.aborted || !movie.open) return
      if (video.readyState > 0 && video.currentTime > 0) resumeAt = video.currentTime
      useNext()
    }
    const watchLoad = () => {
      clearTimeout(timer)
      timer = setTimeout(recover, source === 'compact' ? 18000 : 10000)
    }
    const play = () => {
      if (signal.aborted || !movie.open) return
      message()
      watchLoad()
      video.play().catch(error => {
        if (signal.aborted || error.name === 'AbortError') return
        if (error.name !== 'NotAllowedError') return recover()
        clearTimeout(timer)
        message('Your browser needs a tap to start the sound.', 'Play with sound')
        action.onclick = play
      })
    }

    message(source === 'compact' ? 'Loading a smaller copy with sound…' : '')
    watchLoad()
    try {
      const url = source === 'compact' ? await compactFilm(signal) : source
      if (signal.aborted || !movie.open) return
      video.src = url
      video.addEventListener('error', recover, {signal})
      video.addEventListener('waiting', () => { if (!video.paused) watchLoad() }, {signal})
      video.addEventListener('pause', () => { if (!video.error) clearTimeout(timer) }, {signal})
      video.addEventListener('playing', () => {
        clearTimeout(timer)
        message()
        preferred = source
        save.href = url
        save.download = source === webm ? 'The-Next-Light.webm' : 'The-Next-Light.mp4'
      }, {signal})
      video.currentTime = resumeAt
      play()
    } catch {
      if (!signal.aborted) useNext()
    }
  }

  function begin(start) {
    resumeAt = start
    remaining = [preferred, ...formats.filter(f => f !== preferred)]
    video.muted = false
    if (video.volume === 0) video.volume = .85
    useNext()
  }

  function showMovie(event) {
    lastButton = event.currentTarget
    movie.showModal()
    movie.scrollTop = 0
    video.poster = resolveStill('assets/film-stop.webp')
    begin(Number(lastButton.dataset.start || 0))
  }
  document.querySelectorAll('.watch').forEach(b => b.addEventListener('click',showMovie))
  el('.close-film').addEventListener('click',() => movie.close())
  el('.film-study').addEventListener('click',() => movie.close('study'))
  const still=el('.cover img')
  const resolveStill = src => matchMedia('(max-width: 40rem)').matches ? src.replace(/\.webp$/, '-640.webp') : src
  const initial=still.getAttribute('src')
  const sizes = still.getAttribute('srcset')
  document.querySelectorAll('.cuts button').forEach((b,i) => {
    const src='assets/film-'+['stop','aerial','chip','drive'][i]+'.webp'
    for(const event of ['focus','pointerenter']) b.addEventListener(event,()=>{ still.removeAttribute('srcset'); still.src=resolveStill(src) })
    for(const event of ['blur','pointerleave']) b.addEventListener(event,()=>{ if(sizes) still.setAttribute('srcset',sizes); still.src=initial })
  })
  movie.addEventListener('click', event => {
    if (event.target !== movie) return
    const r = movie.getBoundingClientRect()
    if (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) movie.close()
  })
  movie.addEventListener('close', () => {
    cancelAttempt()
    video.pause()
    video.removeAttribute('src')
    video.load()
    message()
    el('.film-links details').open = false
    if (movie.returnValue === "study" && surface) previousFocus = lastButton
    else lastButton?.focus({preventScroll:true})
    movie.returnValue = ''
  })

  if (!surface) return
  const compactDiagram=matchMedia('(max-width: 33rem)')
  function renderDevices() {
    el('.devices').classList.toggle('illustrated', !compactDiagram.matches)
    if(compactDiagram.matches){
      document.querySelectorAll('.device canvas').forEach(c=>{
        c.hidden=true
        c.nextElementSibling.style.display=''
      })
      return
    }
    const assets=[
      ['computer',.565,122,40],['firewall',1.05,93,0],['router',1.1,66,0],
      ['cloud',1.09,84,0],['rack',.971,105,0]
    ]
    document.querySelectorAll('.device canvas').forEach((c,i)=>{
      const draw=c.getContext('2d')
      if (!draw) return
      draw.clearRect(0,0,c.width,c.height)
      const scene=new InkScene(draw,dark())
      const [method,scale,cy,cz]=assets[i]
      scene.view(26,17,164,144,scale,[6,cy,cz])
      scene[method](1.1,'terminal')
      c.hidden=false
      c.nextElementSibling.style.display='none'
    })
  }
  if (typeof InkScene !== 'undefined' && el('.device canvas')?.getContext('2d')?.roundRect) {
    compactDiagram.addEventListener('change',renderDevices)
    new MutationObserver(renderDevices).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
    renderDevices()
  }

  // Stop the native SVG clock when the drawing isn't being viewed.
  const small = matchMedia('(max-width:48rem)')
  const fit = () => {
    surface.setAttribute('viewBox',small.matches ? '0 20 1300 580' : '0 0 1300 620')
    surface.setAttribute('preserveAspectRatio',small.matches ? 'xMidYMid slice' : 'xMidYMid meet')
  }
  fit()
  small.addEventListener('change',fit)
  if (typeof surface.pauseAnimations !== 'function') return
  let paused = reduce.matches, visible = true
  function sync() {
    if (paused || !visible || document.hidden || document.querySelector('dialog[open]')) surface.pauseAnimations()
    else surface.unpauseAnimations()
  }
  function setPaused(stop) {
    paused = stop
    const label = (paused ? 'Play' : 'Pause') + ' background animation'
    pause.title = label
    pause.setAttribute('aria-label',label)
    pause.querySelector('use').setAttribute('href','assets/icons.svg#'+(paused?'play':'pause'))
    sync()
  }
  pause.addEventListener('click',()=>setPaused(!paused))
  reduce.addEventListener('change',()=>setPaused(reduce.matches))
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries.at(-1).isIntersecting
      sync()
    }).observe(art)
  }
  document.addEventListener('visibilitychange',sync)
  const modalObserver = new MutationObserver(sync)
  document.querySelectorAll('dialog').forEach(d=>modalObserver.observe(d,{attributes:true,attributeFilter:['open']}))
  pause.hidden = false
  setPaused(paused)
})()
