// One shared, non-interactive light, positioned in viewport coordinates.
(() => {
  'use strict'
  const allow = matchMedia('(prefers-reduced-motion: no-preference) and (forced-colors: none)')
  const light = document.createElement('div')
  light.className = 'cursor-glow'
  light.setAttribute('aria-hidden','true')
  let x, y, frame = 0

  // Modal dialogs render above every normal z-index. Move the same light into
  // that layer and keep it fixed when a long case study scrolls.
  function placeLight() {
    const host = document.querySelector('dialog[open]') || document.body
    if (light.parentElement !== host) host.append(light)
  }
  const dialogs = new MutationObserver(placeLight)
  for (const dialog of document.querySelectorAll('dialog')) {
    dialogs.observe(dialog, {attributes:true, attributeFilter:['open']})
  }
  placeLight()

  function paint() {
    frame = 0
    light.style.transform = 'translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)'
    light.classList.add('visible')
  }
  function follow(event) {
    if (!allow.matches || !event.isPrimary) return
    x = event.clientX
    y = event.clientY
    if (!frame) frame = requestAnimationFrame(paint)
  }
  function hide() {
    cancelAnimationFrame(frame)
    frame = 0
    light.classList.remove('visible')
  }
  const pointer = {capture:true,passive:true}
  window.addEventListener('pointermove',follow,pointer)
  window.addEventListener('pointerdown',follow,pointer)
  window.addEventListener('pointerup',event => {
    if (event.pointerType === 'touch') hide()
  },pointer)
  window.addEventListener('pointercancel',hide,pointer)
  document.documentElement.addEventListener('pointerleave',hide)
  window.addEventListener('blur',hide)
  window.addEventListener('pagehide',hide)
  window.addEventListener('keydown',hide,true)
  document.addEventListener('visibilitychange',hide)
  allow.addEventListener('change',hide)
})()
