(() => {
  const ids = new Map([['#work','#projects'],['#main','#home'],['#process','#services'],['#updates','#notes']])
  if (location.hash === '#fyp') location.replace('/traffic')
  else if (ids.has(location.hash)) location.replace(ids.get(location.hash))
})()
