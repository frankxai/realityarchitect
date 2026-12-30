import * as mcp from '../app/api/mcp/route'
import * as waitlist from '../app/api/waitlist/route'
import { headers } from './files.generated.mjs'

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> }
}

type Handler = (request: Request) => Response | Promise<Response>
const routes: Record<string, Record<string, Handler>> = { '/api/mcp': { ...mcp } as never, '/api/waitlist': { ...waitlist } as never }

const METHODS = ['DELETE', 'GET', 'HEAD', 'OPTIONS', 'PATCH', 'POST', 'PUT']

// Next answers HEAD, OPTIONS and unsupported methods for a route on its own; a Worker has to.
async function answer(route: Record<string, Handler>, request: Request): Promise<Response> {
  const { method } = request
  const handler = METHODS.includes(method) ? route[method] : undefined
  if (handler) return handler(request)
  if (method === 'HEAD' && route.GET) return new Response(null, await route.GET(request))
  if (method === 'OPTIONS') {
    const allowed = METHODS.filter((name) => route[name] || name === 'OPTIONS' || (name === 'HEAD' && route.GET))
    return new Response(null, { status: 204, headers: { Allow: allowed.join(', ') } })
  }
  return new Response(null, { status: METHODS.includes(method) ? 405 : 400 })
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname, search } = new URL(request.url)
    let response: Response
    const REDIRECTS: Record<string, string> = { '/waitlist': '/apply' }
    if (Object.hasOwn(REDIRECTS, pathname)) {
      // next.config.mjs redirects answered here so they carry the same security headers as every
      // other answer; wrangler run_worker_first lists /waitlist so the Worker runs before _redirects.
      response = new Response(null, { status: 308, headers: { Location: `${REDIRECTS[pathname]}${search}` } })
    } else if (pathname.length > 1 && pathname.endsWith('/')) {
      // Next answers a trailing slash with a 308, which keeps the method and the body of a sign-up.
      const target = `/${pathname.replace(/^\/+|\/+$/g, '')}`
      response = new Response(null, { status: 308, headers: { Location: `${target}${search}` } })
    } else {
      const route = Object.hasOwn(routes, pathname) ? routes[pathname] : undefined
      if (!route) return env.ASSETS.fetch(request)
      try {
        const made = await answer(route, request)
        response = new Response(made.body, made)
      } catch (error) {
        console.error('route failed:', pathname, error instanceof Error ? error.name : 'unknown')
        response = new Response(null, { status: 500 })
      }
    }
    // _headers covers static files only, so answers made here take the same set.
    for (const { key, value } of headers) response.headers.set(key, value)
    response.headers.set('Strict-Transport-Security', 'max-age=63072000')
    return response
  },
}

export default worker
