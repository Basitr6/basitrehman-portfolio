// The browser sends an action name and no body. Only this list can reach the dataset.
// Workers Analytics Engine query for the owner to run in their Cloudflare account:
// SELECT blob1 AS action, SUM(_sample_interval) AS clicks FROM basit_actions
// WHERE timestamp > NOW() - INTERVAL '30' DAY GROUP BY action ORDER BY clicks DESC
const actions = new Set([
  'download','resume','explore','interview','propose','source','contact','email','copy',
  'linkedin','client','draft','brief','casePage','services','study','demo','movie','cycle'
])
export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if(!url.pathname.startsWith('/_action/')) return env.ASSETS.fetch(request)
    const name = url.pathname.slice('/_action/'.length)
    const reply = status => new Response(null, {status,headers:{'Cache-Control':'no-store'}})
    if(!actions.has(name) || url.search) return reply(404)
    if(request.method!=='POST') return reply(405)
    if(request.headers.get('Origin')!==url.origin || request.body!==null) return reply(403)
    if(request.headers.get('DNT')==='1' || request.headers.get('Sec-GPC')==='1') return reply(204)
    env.ACTIONS.writeDataPoint({blobs:[name],indexes:[name],doubles:[1]})
    return reply(204)
  }
}
