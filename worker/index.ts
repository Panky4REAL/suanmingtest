import { fetchLiveLotteryData } from '../app/src/lib/lottery-parser'

export interface Env {
  ASSETS: {
    fetch: (request: Request) => Promise<Response>
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    // 提供实时开奖数据 API
    if (url.pathname === '/api/lottery' || url.pathname.startsWith('/api/lottery/')) {
      const type = url.searchParams.get('type') || 'pl5'
      try {
        const result = await fetchLiveLotteryData(type)
        return new Response(JSON.stringify(result), {
          status: 200,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, OPTIONS',
            'Cache-Control': 'public, max-age=180',
          },
        })
      } catch (err: any) {
        return new Response(
          JSON.stringify({
            success: false,
            error: err?.message || 'Failed to fetch lottery data',
          }),
          {
            status: 500,
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'Access-Control-Allow-Origin': '*',
            },
          }
        )
      }
    }

    // 默认路由回源至前端静态资产
    return env.ASSETS.fetch(request)
  },
}
