(() => {
  const legacy = new Map([
    ['hardware','risc-v'], ['python','organizer'], ['security','netsentinel'], ['networking','cisco']
  ])
  const id = legacy.get(new URLSearchParams(location.search).get('id'))
  location.replace(id ? '/#project/' + id : '/#projects')
})()
