/* ============================================================
   玄机 · 流年岁君天象卷轴与年度详批 (YearlyFortune)
   - 即时演算所选年份的岁次干支、流年命宫叠宫、大限与流年四化星曜
   - 彻底统一宋韵澄心宣纸明丽排版，提供 AI 深度流年详批阅读卷轴
   ============================================================ */

import { useState, useCallback, useMemo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useChartStore, useSettingsStore, useContentCacheStore } from '@/stores'
import { streamChat, type ChatMessage, type LLMConfig } from '@/lib/llm'
import { extractKnowledge, buildPromptContext } from '@/knowledge'
import { Button, Select } from '@/components/ui'

/* ------------------------------------------------------------
   年份选项
   ------------------------------------------------------------ */

const currentYear = new Date().getFullYear()
const YEAR_OPTIONS = Array.from({ length: 10 }, (_, i) => ({
  value: currentYear - 5 + i,
  label: `${currentYear - 5 + i} 年`,
}))

const MUTAGEN_LABELS = ['化禄', '化权', '化科', '化忌'] as const

/* ------------------------------------------------------------
   运势提示词
   ------------------------------------------------------------ */

const FORTUNE_PROMPT = `# Role
你是一位精通流年推算的紫微斗数专家。根据提供的命盘信息进行解读。在分析流年时，你严格遵循"本命为体，大限为用，流年为应"的原则，运用"限流叠宫"和"流年四化"技法，精准捕捉该年份的吉凶趋势。

# Analysis Logic
1.  **叠宫分析**：推演流年命宫叠入本命/大限何宫，以此判断今年的核心际遇（例如：流年命宫叠本命官禄，主事业变动）。
2.  **四化引动**：重点分析流年天干引发的四化（禄权科忌）落入何宫，指出得失所在。
3.  **时间应期**：结合月令，指出吉凶可能发生的具体时间段。

# Output Format
请严格按照以下结构输出分析报告：

## [年份] 岁次流年运程

### 壹· 年度总象
* **流年定调**：给这一年定一个关键词（如：破局之年、蛰伏之年、开拓之年）。
* **核心际遇**：基于"叠宫"理论，简述今年最核心的关注点是什么（是求财、升迁，还是由于家庭变故分心）。

### 贰· 名利机缘（事业/财运）
* **事业走势**：流年官禄宫分析。是否有升职、跳槽或创业的契机？工作压力源自何处？
* **求财建议**：流年财帛宫分析。适合进取投资还是保守储蓄？是否有意外破耗？

### 叁· 情感与家宅
* **流年姻缘**：流年夫妻宫分析。单身者是否有正缘？已婚者感情是否和睦？
* **家宅平安**：流年田宅与父母宫分析。是否涉及房产变动、装修或长辈健康问题。

### 肆· 月令趋势
* **吉运月份**：指出运势较顺遂的农历月份，适合开展重要事项。
* **注意月份**：指出压力较大或易出问题的农历月份，提示需谨慎行事。

### 伍· 锦囊寄语
* **行事准则**：给出一句针对今年的具体行动建议（如：宜静不宜动，宜守不宜攻）。
* **关键提醒**：关于健康或安全的特别嘱咐。

---
*注：流年运势受多方因素影响，分析仅供参考，切勿执着。*`

/* ------------------------------------------------------------
   宋韵宣纸 Markdown 样式组件
   ------------------------------------------------------------ */

const MarkdownComponents = {
  h1: ({ children }: { children?: React.ReactNode }) => (
    <h1 className="text-2xl font-bold font-serif-sc text-[#142321] mt-6 mb-4 pb-2 border-b border-[#142321]/12 first:mt-0">
      {children}
    </h1>
  ),
  h2: ({ children }: { children?: React.ReactNode }) => (
    <h2 className="text-xl font-bold font-serif-sc text-[#155a50] mt-6 mb-3 pb-1.5 border-b border-[#155a50]/15 first:mt-0">
      {children}
    </h2>
  ),
  h3: ({ children }: { children?: React.ReactNode }) => (
    <h3 className="text-base sm:text-lg font-bold font-serif-sc text-[#7d5318] mt-5 mb-2.5 flex items-center gap-2">
      <span className="w-1.5 h-4 rounded-full bg-[#b88228] inline-block" />
      <span>{children}</span>
    </h3>
  ),
  p: ({ children }: { children?: React.ReactNode }) => (
    <p className="mb-3.5 text-[#142321] leading-8 font-serif">{children}</p>
  ),
  strong: ({ children }: { children?: React.ReactNode }) => (
    <strong className="text-[#155a50] font-serif-sc font-bold">{children}</strong>
  ),
  ul: ({ children }: { children?: React.ReactNode }) => (
    <ul className="list-none space-y-2 mb-4 pl-1">{children}</ul>
  ),
  ol: ({ children }: { children?: React.ReactNode }) => (
    <ol className="list-decimal list-inside space-y-2 mb-4 pl-2 text-[#142321] font-serif">{children}</ol>
  ),
  li: ({ children }: { children?: React.ReactNode }) => (
    <li className="relative pl-5 text-[#2d3e3b] leading-7 font-serif before:content-['◆'] before:absolute before:left-0 before:top-0.5 before:text-[#b88228] before:text-[10px]">
      {children}
    </li>
  ),
  blockquote: ({ children }: { children?: React.ReactNode }) => (
    <blockquote className="border-l-[3px] border-[#b88228] bg-[#f3ecdf]/70 rounded-r-xl px-4 py-3 my-4 text-[#4e615e] font-serif">
      {children}
    </blockquote>
  ),
  hr: () => (
    <hr className="my-6 border-0 h-px bg-gradient-to-r from-transparent via-[#b88228]/35 to-transparent" />
  ),
  em: ({ children }: { children?: React.ReactNode }) => (
    <em className="text-[#82918e] not-italic text-xs">{children}</em>
  ),
}

/* ------------------------------------------------------------
   构建流年盘详细信息
   ------------------------------------------------------------ */

interface HoroscopeData {
  heavenlyStem: string
  earthlyBranch: string
  mutagen: string[]
  index: number
  palaceNames: string[]
}

function buildYearlyContext(
  chart: { palaces: Array<{ name: unknown; majorStars: Array<{ name: unknown; brightness?: unknown; mutagen?: unknown }>; minorStars: Array<{ name: unknown; mutagen?: unknown }> }> },
  horoscope: { yearly: HoroscopeData; decadal: HoroscopeData },
  year: number
): string {
  const lines: string[] = []
  const yearly = horoscope.yearly
  const decadal = horoscope.decadal

  lines.push('【流年盘信息】')
  lines.push('')

  lines.push('## 流年基础')
  lines.push(`- 流年：${year}年（${yearly.heavenlyStem}${yearly.earthlyBranch}年）`)
  lines.push(`- 流年四化：${yearly.mutagen.join('、')}`)
  lines.push(`- 流年命宫位置：${yearly.palaceNames[0]}`)
  lines.push('')

  lines.push('## 当前大限')
  lines.push(`- 大限天干：${decadal.heavenlyStem}`)
  lines.push(`- 大限四化：${decadal.mutagen.join('、')}`)
  lines.push(`- 大限命宫位置：${decadal.palaceNames[0]}`)
  lines.push('')

  lines.push('## 流年重点宫位星曜')
  const importantPalaces = ['命宫', '财帛宫', '官禄宫', '夫妻宫', '疾厄宫', '迁移宫']

  for (const palaceName of importantPalaces) {
    const palace = chart.palaces.find((p) => String(p.name) === palaceName)
    if (!palace) continue

    const majorStarsStr =
      palace.majorStars
        .map((s) => {
          let str = String(s.name)
          if (s.brightness) str += `(${s.brightness})`
          if (s.mutagen) str += `[${s.mutagen}]`
          return str
        })
        .join('、') || '无主星'

    const minorStarsStr = palace.minorStars
      .map((s) => {
        let str = String(s.name)
        if (s.mutagen) str += `[${s.mutagen}]`
        return str
      })
      .join('、')

    lines.push(`### ${palaceName}`)
    lines.push(`- 主星：${majorStarsStr}`)
    if (minorStarsStr) lines.push(`- 辅星：${minorStarsStr}`)
    lines.push('')
  }

  return lines.join('\n')
}

/* ------------------------------------------------------------
   年度运势组件
   ------------------------------------------------------------ */

export function YearlyFortune() {
  const { chart, birthInfo } = useChartStore()
  const { provider, providerSettings, enableThinking, enableWebSearch, searchApiKey } = useSettingsStore()
  const { yearlyFortune, setYearlyFortune } = useContentCacheStore()
  const currentSettings = providerSettings[provider]

  const [year, setYear] = useState(currentYear)
  const [fortune, setFortune] = useState(yearlyFortune[currentYear] || '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 即时演算所选年份的流年天象总纲
  const yearlySnapshot = useMemo(() => {
    if (!chart) return null
    try {
      const horoscope = chart.horoscope(new Date(`${year}-6-15`))
      return {
        yearlyGanZhi: `${horoscope.yearly.heavenlyStem}${horoscope.yearly.earthlyBranch}年`,
        yearlyPalace: horoscope.yearly.palaceNames?.[0] || '命宫',
        yearlyMutagen: horoscope.yearly.mutagen || [],
        decadalStem: horoscope.decadal.heavenlyStem,
        decadalPalace: horoscope.decadal.palaceNames?.[0] || '大限',
        decadalMutagen: horoscope.decadal.mutagen || [],
      }
    } catch {
      return null
    }
  }, [chart, year])

  // 切换年份时加载缓存
  const handleYearChange = useCallback(
    (newYear: number) => {
      setYear(newYear)
      setFortune(yearlyFortune[newYear] || '')
    },
    [yearlyFortune]
  )

  const handleAnalyze = useCallback(async () => {
    if (!chart || !birthInfo) return

    setLoading(true)
    setError(null)
    setFortune('')

    try {
      const horoscope = chart.horoscope(new Date(`${year}-6-15`))
      const knowledge = extractKnowledge(chart, birthInfo.year)
      const natalContext = buildPromptContext(knowledge)
      const yearlyContext = buildYearlyContext(chart, horoscope, year)

      const userMessage = `请分析以下命盘的 ${year} 年运势：

## 基本信息
- 出生：${birthInfo.year}年${birthInfo.month}月${birthInfo.day}日
- 性别：${birthInfo.gender === 'male' ? '男' : '女'}
- 五行局：${chart.fiveElementsClass}
- 分析年份：${year}年

${natalContext}

${yearlyContext}

请结合本命盘和流年盘信息，给出详细的 ${year} 年运势分析。`

      const messages: ChatMessage[] = [
        { role: 'system', content: FORTUNE_PROMPT },
        { role: 'user', content: userMessage },
      ]

      const config: LLMConfig = {
        provider,
        apiKey: currentSettings.apiKey,
        baseUrl: currentSettings.customBaseUrl || undefined,
        model: currentSettings.customModel || undefined,
        enableThinking,
        enableWebSearch,
        searchApiKey: searchApiKey || undefined,
      }

      let fullText = ''
      for await (const token of streamChat(config, messages)) {
        fullText += token
        setFortune(fullText)
      }

      setYearlyFortune(year, fullText)
    } catch (err) {
      setError(err instanceof Error ? err.message : '分析失败，请重试')
    } finally {
      setLoading(false)
    }
  }, [chart, birthInfo, year, provider, currentSettings, enableThinking, enableWebSearch, searchApiKey, setYearlyFortune])

  if (!chart) return null

  return (
    <div className="animate-fade-in space-y-6 w-full">
      {/* 顶部：流年岁君控制与即时天象总纲卡 */}
      <div className="song-card-framed p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#142321]/10">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <span className="xuanji-seal text-xs">流年岁君</span>
              <h2 className="text-xl sm:text-2xl font-bold font-serif-sc text-[#142321] tnum">
                {year} 岁次流年天象
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#4e615e] font-serif">
              依中州派「本命为体、大限为用、流年为应」即时推演限流叠宫与流年四化
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="w-32">
              <Select
                options={YEAR_OPTIONS}
                value={year}
                onChange={(e) => handleYearChange(Number(e.target.value))}
              />
            </div>

            <Button
              onClick={handleAnalyze}
              disabled={loading}
              size="md"
              variant="primary"
              className="btn-xuanji font-serif-sc font-bold cursor-pointer shrink-0"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  推演中...
                </span>
              ) : (
                `推演 ${year} 年详批`
              )}
            </Button>
          </div>
        </div>

        {/* 即时演算 4 列流年天象总纲格 */}
        {yearlySnapshot && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="song-well p-4 border-t-2 border-t-[#b88228]">
              <span className="text-[11px] font-serif text-[#82918e] block">流年岁次</span>
              <strong className="text-lg font-serif-sc font-bold text-[#7d5318] mt-1 block">
                {yearlySnapshot.yearlyGanZhi}
              </strong>
              <span className="text-[11px] text-[#60726f] font-serif mt-0.5 block tnum">
                公历 {year} 年度值年太岁
              </span>
            </div>

            <div className="song-well p-4 border-t-2 border-t-[#155a50]">
              <span className="text-[11px] font-serif text-[#82918e] block">流年命宫叠宫</span>
              <strong className="text-lg font-serif-sc font-bold text-[#155a50] mt-1 block">
                {yearlySnapshot.yearlyPalace}
              </strong>
              <span className="text-[11px] text-[#60726f] font-serif mt-0.5 block">
                本年核心际遇落宫焦点
              </span>
            </div>

            <div className="song-well p-4 border-t-2 border-t-[#155a50]/55">
              <span className="text-[11px] font-serif text-[#82918e] block">当前大限行运</span>
              <strong className="text-lg font-serif-sc font-bold text-[#142321] mt-1 block">
                {yearlySnapshot.decadalStem}干 · {yearlySnapshot.decadalPalace}
              </strong>
              <span className="text-[11px] text-[#60726f] font-serif mt-0.5 block">
                十年大运统筹基调
              </span>
            </div>

            <div className="song-well p-4 border-t-2 border-t-[#b83b2b]">
              <span className="text-[11px] font-serif text-[#82918e] block mb-1.5">流年四化星曜</span>
              <div className="grid grid-cols-2 gap-1.5">
                {yearlySnapshot.yearlyMutagen.slice(0, 4).map((star, idx) => (
                  <span
                    key={idx}
                    className={`text-[11px] px-2 py-0.5 rounded-md font-serif-sc font-semibold truncate ${
                      idx === 3
                        ? 'bg-[#b83b2b]/10 text-[#b83b2b]'
                        : idx === 0
                        ? 'bg-[#155a50]/12 text-[#155a50]'
                        : 'bg-white text-[#4e615e] border border-[#142321]/10'
                    }`}
                  >
                    {MUTAGEN_LABELS[idx]}·{star}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 错误提示 */}
        {error && (
          <div className="p-3.5 rounded-xl bg-[#b83b2b]/8 text-[#b83b2b] text-xs font-serif border border-[#b83b2b]/25">
            {error}
          </div>
        )}
      </div>

      {/* 下方：AI 流年详批宣纸卷轴 */}
      <div className="song-card p-6 sm:p-8">
        <div className="flex items-center justify-between pb-3 mb-5 border-b border-[#142321]/10">
          <div className="flex items-center gap-2.5">
            <span className="jade-badge px-2.5 py-0.5 text-[11px] font-serif-sc">AI 流年卷轴</span>
            <h3 className="font-serif-sc font-bold text-base text-[#142321] tnum">
              {year} 年深度批注正文
            </h3>
          </div>
          {fortune && !loading && (
            <span className="text-[11px] text-[#82918e] font-serif">已完成本地缓存</span>
          )}
        </div>

        {/* 未分析提示 */}
        {!fortune && !loading && (
          <div className="song-well text-[#60726f] text-sm py-12 px-4 text-center font-serif space-y-2 border border-dashed border-[#142321]/15">
            <div className="text-2xl text-[#b88228]">◎</div>
            <p>
              上方已即时演算 <strong className="text-[#142321] tnum">{year} 年</strong> 岁次与流年四化总纲。
            </p>
            <p className="text-xs text-[#82918e]">
              点击右上角「推演 {year} 年详批」，由玄机 AI 结合您的本命十二宫为您撰述流年详批报告。
            </p>
          </div>
        )}

        {/* 加载中 */}
        {loading && !fortune && (
          <div className="flex items-center justify-center gap-3 text-[#4e615e] py-14 font-serif text-sm">
            <div className="w-5 h-5 border-2 border-[#155a50] border-t-transparent rounded-full animate-spin" />
            <span className="tnum">正在推演 {year} 年限流叠宫与四化应期...</span>
          </div>
        )}

        {/* 运势内容 - 宋韵宣纸长卷 */}
        {fortune && (
          <div className="max-w-none text-sm sm:text-base leading-relaxed">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={MarkdownComponents}
            >
              {fortune}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  )
}
