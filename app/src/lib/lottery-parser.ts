// 统一彩票解析器
export interface RemoteDraw {
  issue: string
  date: string
  reds: number[]
  blues: number[]
  poolPrize?: string
}

export async function fetchLiveLotteryData(type: string): Promise<{ success: boolean; type: string; draws: RemoteDraw[]; latest?: RemoteDraw; error?: string }> {
  const headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml',
    'Referer': 'https://www.500.com/'
  }

  try {
    const draws: RemoteDraw[] = []
    
    // 1. 抓取走势图获得连续历史期次
    let chartUrl = ''
    if (type === 'pl5') chartUrl = 'https://datachart.500.com/plw/'
    else if (type === 'pl3') chartUrl = 'https://datachart.500.com/pls/'
    else if (type === 'fc3d') chartUrl = 'https://datachart.500.com/sd/'
    else if (type === 'dlt') chartUrl = 'https://datachart.500.com/dlt/'
    else if (type === 'ssq') chartUrl = 'https://datachart.500.com/ssq/'
    else if (type === 'kl8') chartUrl = 'https://datachart.500.com/kl8/'

    if (chartUrl) {
      const resp = await fetch(chartUrl, { headers })
      const buf = await resp.arrayBuffer()
      const html = new TextDecoder('gbk').decode(buf)

      if (type === 'pl5' || type === 'pl3') {
        const rows = [...html.matchAll(/<tr[^>]*>.*?<td[^>]*>(\d{5})<\/td>(.*?)<\/tr>/gs)]
        for (const r of rows) {
          const balls = [...r[2].matchAll(/class=\"[^\"]*chartBall[^\"]*\"[^>]*>(\d+)<\/td>/g)].map(m => parseInt(m[1], 10))
          if (type === 'pl5' && balls.length === 5) {
            draws.push({ issue: r[1], date: '', reds: balls, blues: [] })
          } else if (type === 'pl3' && balls.length >= 3) {
            draws.push({ issue: r[1], date: '', reds: balls.slice(0, 3), blues: [] })
          }
        }
      } else if (type === 'fc3d') {
        const rows = [...html.matchAll(/<tr[^>]*>.*?<td[^>]*>(\d{7})<\/td>(.*?)<\/tr>/gs)]
        for (const r of rows) {
          const balls = [...r[2].matchAll(/class=\"[^\"]*chartBall[^\"]*\"[^>]*>(\d+)<\/td>/g)].map(m => parseInt(m[1], 10))
          if (balls.length >= 3) {
            draws.push({ issue: r[1], date: '', reds: balls.slice(0, 3), blues: [] })
          }
        }
      } else if (type === 'dlt') {
        const rows = [...html.matchAll(/<tr[^>]*>.*?<td[^>]*>(\d{5})\s*<\/td>(.*?)<\/tr>/gs)]
        for (const r of rows) {
          const reds = [...r[2].matchAll(/class=\"chartBall01\">(\d+)<\/td>/g)].map(m => parseInt(m[1], 10))
          const blues = [...r[2].matchAll(/class=\"chartBall02\">(\d+)<\/td>/g)].map(m => parseInt(m[1], 10))
          if (reds.length === 5 && blues.length === 2) {
            draws.push({ issue: r[1], date: '', reds, blues })
          }
        }
      } else if (type === 'ssq') {
        const rows = [...html.matchAll(/<tr[^>]*>.*?<td[^>]*>(\d{5,7})\s*<\/td>(.*?)<\/tr>/gs)]
        for (const r of rows) {
          const reds = [...r[2].matchAll(/class=\"chartBall01\">(\d+)<\/td>/g)].map(m => parseInt(m[1], 10))
          const blues = [...r[2].matchAll(/class=\"chartBall02\">(\d+)<\/td>/g)].map(m => parseInt(m[1], 10))
          const iss = r[1].length === 7 ? r[1] : '20' + r[1]
          if (reds.length === 6 && blues.length === 1) {
            draws.push({ issue: iss, date: '', reds, blues })
          }
        }
      } else if (type === 'kl8') {
        const rows = [...html.matchAll(/<tr[^>]*>.*?<td[^>]*>(\d{5,7})\s*<\/td>(.*?)<\/tr>/gs)]
        for (const r of rows) {
          const balls = [...r[2].matchAll(/class=\"[^\"]*chartBall[^\"]*\"[^>]*>(\d+)<\/td>/g)].map(m => parseInt(m[1], 10))
          const iss = r[1].length === 7 ? r[1] : '20' + r[1]
          if (balls.length === 20) {
            draws.push({ issue: iss, date: '', reds: balls, blues: [] })
          }
        }
      }
    }

    // 2. 抓取主页核实最新日期与最新期开奖
    let latestItem: RemoteDraw | undefined
    try {
      const kjResp = await fetch('https://kaijiang.500.com/', { headers })
      const kjBuf = await kjResp.arrayBuffer()
      const kjHtml = new TextDecoder('gbk').decode(kjBuf)
      const codeKey = type === 'pl5' ? 'plw' : type === 'pl3' ? 'pls' : type === 'fc3d' ? 'sd' : type
      const trMatch = kjHtml.match(new RegExp('<tr id=\"' + codeKey + '\">(.*?)<\\/tr>', 's'))
      if (trMatch) {
        const tr = trMatch[1]
        const rawIssue = tr.match(/(\d+)期/)?.[1] || ''
        const resStr = tr.match(/formatResult\('[^']+',\s*'([^']+)'/)?.[1] || ''
        const dateStr = tr.match(/(\d{4}-\d{2}-\d{2})/)?.[1] || ''
        const poolStr = tr.match(/formatCCMoney\('[^']+',\s*'([^']+)'/)?.[1] || ''

        let reds: number[] = []
        let blues: number[] = []

        if (resStr.includes('|')) {
          const parts = resStr.split('|')
          reds = parts[0].split(',').map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n))
          blues = parts[1].split(',').map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n))
        } else if (resStr) {
          reds = resStr.split(',').map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n))
        }

        const fullIssue = (type === 'ssq' || type === 'fc3d' || type === 'kl8') && rawIssue.length === 5
          ? '20' + rawIssue
          : rawIssue

        let poolText = ''
        if (poolStr && poolStr !== '0') {
          const num = parseFloat(poolStr)
          if (!isNaN(num) && num > 0) {
            poolText = (num / 100000000).toFixed(2) + '亿'
          }
        }

        if (fullIssue && reds.length > 0) {
          latestItem = {
            issue: fullIssue,
            date: dateStr,
            reds,
            blues,
            poolPrize: poolText
          }
        }
      }
    } catch (e) {
      console.warn('Failed to parse kaijiang home latest draw:', e)
    }

    // 按开奖周期倒推填充日期
    draws.reverse() // 变为最新期在首位
    if (draws.length > 0) {
      const topIssue = draws[0]
      let startDateStr = latestItem?.date || new Date().toISOString().slice(0, 10)
      if (latestItem && latestItem.issue === topIssue.issue) {
        topIssue.date = latestItem.date
        topIssue.poolPrize = latestItem.poolPrize
      }

      // 倒推连续日期
      let curDate = new Date(startDateStr)
      for (let i = 0; i < draws.length; i++) {
        if (!draws[i].date) {
          const y = curDate.getFullYear()
          const m = String(curDate.getMonth() + 1).padStart(2, '0')
          const d = String(curDate.getDate()).padStart(2, '0')
          draws[i].date = `${y}-${m}-${d}`
        }
        // 下一期前进一步递减
        curDate = prevDrawDate(curDate, type)
      }
    }

    // 若 kaijiang.500.com 上的最新期比走势大表还要新，置于首位
    if (latestItem && !draws.some(d => d.issue === latestItem?.issue)) {
      draws.unshift(latestItem)
    }

    return {
      success: true,
      type,
      draws,
      latest: draws[0]
    }
  } catch (err: any) {
    return {
      success: false,
      type,
      draws: [],
      error: err?.message || String(err)
    }
  }
}

function prevDrawDate(d: Date, type: string): Date {
  if (type === 'dlt') {
    let cur = new Date(d.getTime() - 86400000)
    while (cur.getDay() !== 1 && cur.getDay() !== 3 && cur.getDay() !== 6) {
      cur = new Date(cur.getTime() - 86400000)
    }
    return cur
  } else if (type === 'ssq') {
    let cur = new Date(d.getTime() - 86400000)
    while (cur.getDay() !== 0 && cur.getDay() !== 2 && cur.getDay() !== 4) {
      cur = new Date(cur.getTime() - 86400000)
    }
    return cur
  } else {
    // 每日开奖
    return new Date(d.getTime() - 86400000)
  }
}
