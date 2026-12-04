/* ============================================================
   玄机 (XuanJi) - 宋韵天工 · 东方现代排印馆主架构
   废除传统侧边栏，采用「天枢悬浮顶栏 + 移动端底部灵枢坞」：
   1. 彩票 (官方走势大表、算法规律推荐、周易互动起卦)
   2. 原型 (160种命运分身典藏、MBTI全息共振、分身问策室)
   3. 时运指南 (当代岁时历书、流年岁君天象卷轴)
   ============================================================ */

import { useState, useMemo, type ReactNode } from 'react'
import { BirthForm } from '@/components/BirthForm'
import { SettingsPanel } from '@/components/SettingsPanel'
import { YearlyFortune, DailyFortune } from '@/components/fortune'
import { DestinyAvatar } from '@/components/avatar'
import { DestinyChat } from '@/components/chat'
import { MBTIAnalysisView } from '@/components/mbti'
import { LotteryView } from '@/components/lottery'
import { useChartStore } from '@/stores'
import { generateChart, hourToShichen, type BirthInfo } from '@/lib/astro'

export type TabType = 'lottery' | 'avatar' | 'fortune'

/* ------------------------------------------------------------
   定制东方线性 SVG 图标集 (取代系统 Emoji，凸显宋韵精致质感)
   ------------------------------------------------------------ */

function IconAstrolabeLogo() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4.5" strokeDasharray="2 2" />
      <path d="M12 2v4M12 18v4M2 12h4M18 12h4" strokeLinecap="round" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  )
}

function IconLotteryOrbit() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M7.5 14.5c2.2-3.5 6.8-3.5 9 0" />
      <circle cx="10" cy="9.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="14.5" cy="9.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

function IconArchetypePrism() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 3 20 8.5 17 19.5 7 19.5 4 8.5" />
      <circle cx="12" cy="12" r="2.2" />
    </svg>
  )
}

function IconSundialCompass() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5l3.5 2" />
      <path d="M12 2v1.5M12 20.5V22M2 12h1.5M20.5 12H22" />
    </svg>
  )
}

function IconSettingsGear() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09c-.658.003-1.25.396-1.51 1Z" />
    </svg>
  )
}

function IconStarSpark() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l1.9 5.5L19.5 10l-5.6 1.5L12 17l-1.9-5.5L4.5 10l5.6-1.5L12 3z" />
    </svg>
  )
}

function IconResonance() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9.5" cy="12" r="5.5" />
      <circle cx="14.5" cy="12" r="5.5" />
    </svg>
  )
}

function IconChatScroll() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 1 1 18 0Z" />
    </svg>
  )
}

const NAV_ITEMS: Array<{
  key: TabType
  label: string
  code: string
  renderIcon: () => ReactNode
}> = [
  { key: 'lottery', label: '彩票', code: '01', renderIcon: () => <IconLotteryOrbit /> },
  { key: 'avatar', label: '原型', code: '02', renderIcon: () => <IconArchetypePrism /> },
  { key: 'fortune', label: '时运指南', code: '03', renderIcon: () => <IconSundialCompass /> },
]

export default function App() {
  const { chart, birthInfo, clear, setBirthInfo, setChart } = useChartStore()

  // 核心一级导航：三大核心殿堂，默认直接进入彩票
  const [activeTab, setActiveTab] = useState<TabType>('lottery')

  // 子功能切换状态
  const [avatarSubTab, setAvatarSubTab] = useState<'persona' | 'mbti' | 'chat'>('persona')
  const [fortuneSubTab, setFortuneSubTab] = useState<'daily' | 'yearly'>('daily')

  // 全局弹窗控制
  const [showBirthModal, setShowBirthModal] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showFAQ, setShowFAQ] = useState(false)

  // 实时干支与当前时辰微历
  const microCalendar = useMemo(() => {
    const now = new Date()
    const y = now.getFullYear()
    const m = now.getMonth() + 1
    const d = now.getDate()
    const h = now.getHours()
    const tianGan = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
    const diZhi = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']
    const daySeed = y * 365 + m * 31 + d
    const ganZhi = `${tianGan[(daySeed + 6) % 10]}${diZhi[(daySeed + 2) % 12]}`
    const shichen = hourToShichen(h)
    return {
      dateText: `${m}月${d}日`,
      ganZhi,
      shichen,
    }
  }, [])

  // 当前已排命盘主星摘要
  const chartSummary = useMemo(() => {
    if (!chart || !birthInfo) return null
    const mingPalace = chart.palaces.find((p) => p.name === '命宫')
    const majorStars = mingPalace?.majorStars?.map((s) => s.name).join(' · ') || '紫微'
    const shenPalace = chart.palaces.find((p) => p.isBodyPalace)?.name || '身宫'
    const dateCode = `${birthInfo.year}.${String(birthInfo.month).padStart(2, '0')}.${String(birthInfo.day).padStart(2, '0')}`
    return {
      genderLabel: birthInfo.gender === 'male' ? '乾造' : '坤造',
      majorStars,
      shenPalace,
      bureau: chart.fiveElementsClass || '五行局',
      dateCode,
      chineseDate: chart.chineseDate,
    }
  }, [chart, birthInfo])

  // 免输入一键体验示例案例
  const handleQuickLoadSample = () => {
    const sampleBirth: BirthInfo = { year: 1992, month: 8, day: 15, hour: 12, gender: 'male' }
    const c = generateChart(sampleBirth)
    setBirthInfo(sampleBirth)
    setChart(c)
    if (activeTab === 'lottery') {
      setActiveTab('avatar')
    }
  }

  // 本命星盘速览条 (在「原型」与「时运指南」已立盘后共享呈现)
  const renderNatalStatusBar = () => {
    if (!chartSummary) return null
    return (
      <div className="song-card px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="xuanji-seal text-[11px]">{chartSummary.genderLabel}</span>
          <span className="font-serif-sc font-bold text-sm text-[#142321]">
            命宫 · {chartSummary.majorStars}
          </span>
          <span className="text-[#142321]/20 hidden sm:inline">|</span>
          <span className="jade-badge px-2.5 py-0.5 text-[11px] font-serif-sc">
            {chartSummary.bureau}
          </span>
          <span className="gold-badge px-2.5 py-0.5 text-[11px] font-serif-sc">
            身居{chartSummary.shenPalace}
          </span>
          <span className="text-[#60726f] font-mono tnum text-[11px] hidden md:inline">
            {chartSummary.dateCode} · {chartSummary.chineseDate}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowBirthModal(true)}
            className="px-3 py-1.5 rounded-xl bg-[#f3ecdf] hover:bg-[#e9dfcc] border border-[#142321]/10 text-xs font-serif-sc font-semibold text-[#155a50] transition-colors cursor-pointer"
          >
            更换生辰
          </button>
          <button
            type="button"
            onClick={clear}
            className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#b83b2b]/8 border border-[#142321]/10 text-xs font-serif text-[#60726f] hover:text-[#b83b2b] transition-colors cursor-pointer"
          >
            清空重排
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f6f1e7] text-[#142321] overflow-x-hidden font-sans selection:bg-[#155a50]/20 relative">
      {/* 澄心宣纸微肌理与天光晕染 */}
      <div className="fixed inset-0 almanac-grain pointer-events-none z-0" />
      <div className="fixed inset-0 song-grid-bg pointer-events-none opacity-65 z-0" />
      <div className="fixed -top-28 -left-24 w-[420px] h-[420px] ink-wash-circle bg-[#155a50]/10 z-0" />
      <div className="fixed top-1/3 -right-28 w-[360px] h-[360px] ink-wash-circle bg-[#b88228]/10 z-0" />

      {/* ============================================================
         天枢悬浮顶栏 (Sticky Heavenly Pivot Top Pavilion)
         ============================================================ */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-[#fcfbf7]/88 border-b border-[#142321]/10 shadow-[0_6px_24px_-12px_rgba(48,38,20,0.12)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* 左侧：浑天方印徽标 + 实时干支微历 */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setActiveTab('lottery')}
              className="flex items-center gap-2.5 group cursor-pointer text-left"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#17675b] to-[#0e4038] text-[#f6f1e7] flex items-center justify-center shadow-xs border border-[#d6b26e]/30 group-hover:scale-[1.03] transition-transform shrink-0">
                <IconAstrolabeLogo />
              </div>
              <div className="flex flex-col leading-none">
                <div className="flex items-center gap-1.5">
                  <span className="font-serif-sc font-black text-base tracking-wide text-[#142321]">
                    玄机
                  </span>
                  <span className="text-[10px] font-serif-da uppercase tracking-widest text-[#82918e] hidden sm:inline">
                    XuanJi
                  </span>
                </div>
                <span className="text-[10px] text-[#60726f] font-serif mt-0.5 hidden sm:inline">
                  数理走势 · 原型时运
                </span>
              </div>
            </button>

            <div className="hidden lg:flex items-center gap-1.5 pl-3 ml-1 border-l border-[#142321]/10 text-[11px] font-serif text-[#4e615e] tnum">
              <span className="w-1.5 h-1.5 rounded-full bg-[#b88228]" />
              <span>{microCalendar.dateText}</span>
              <span className="text-[#155a50] font-bold">{microCalendar.ganZhi}日</span>
              <span className="px-1.5 py-0.5 rounded bg-[#efe8da] text-[#7d5318] font-serif-sc text-[10px]">
                {microCalendar.shichen}
              </span>
            </div>
          </div>

          {/* 中央：三大殿堂核心分段切换坞 (桌面端) */}
          <nav
            aria-label="核心模块"
            className="hidden md:flex items-center p-1 rounded-2xl bg-[#efe8da]/80 border border-[#142321]/8 shadow-inner"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.key
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveTab(item.key)}
                  className={`
                    flex items-center gap-2 px-4 lg:px-5 py-1.5 rounded-xl text-xs lg:text-sm font-serif-sc transition-all duration-200 cursor-pointer
                    ${isActive
                      ? 'bg-[#155a50] text-white font-bold shadow-[0_4px_12px_-2px_rgba(21,90,80,0.4)]'
                      : 'text-[#4e615e] hover:text-[#142321] hover:bg-white/60 font-medium'
                    }
                  `}
                >
                  <span className={isActive ? 'text-[#f0d59c]' : 'text-[#155a50]/75'}>
                    {item.renderIcon()}
                  </span>
                  <span>{item.label}</span>
                  <span
                    className={`text-[10px] font-mono tnum hidden lg:inline ${
                      isActive ? 'text-white/65' : 'text-[#82918e]'
                    }`}
                  >
                    {item.code}
                  </span>
                </button>
              )
            })}
          </nav>

          {/* 右侧：本命灵枢胶囊 + 说明与设置 */}
          <div className="flex items-center gap-2 shrink-0">
            {chartSummary ? (
              <button
                type="button"
                onClick={() => setShowBirthModal(true)}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#155a50]/25 hover:border-[#155a50] text-xs text-[#142321] shadow-2xs transition-all cursor-pointer"
                title="点击修改或切换排盘生辰"
              >
                <span className="w-2 h-2 rounded-full bg-[#155a50]" />
                <span className="font-serif-sc font-bold text-[#155a50]">
                  {chartSummary.genderLabel}
                </span>
                <span className="hidden sm:inline font-serif text-[#4e615e] max-w-[90px] truncate">
                  {chartSummary.majorStars}
                </span>
                <span className="font-mono tnum text-[11px] text-[#82918e] hidden md:inline">
                  {chartSummary.dateCode}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowBirthModal(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-serif-sc font-bold border border-[#b88228]/45 bg-[#f7eedb]/85 text-[#7d5318] hover:bg-[#b88228] hover:text-white transition-all shadow-2xs cursor-pointer"
              >
                <IconStarSpark />
                <span>立盘定象</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowFAQ(true)}
              className="px-2.5 py-1.5 rounded-xl text-xs font-serif-sc text-[#4e615e] hover:text-[#155a50] hover:bg-[#efe8da]/70 transition-colors cursor-pointer"
              title="使用说明与算法原理"
            >
              说明
            </button>

            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="w-8 h-8 rounded-xl border border-[#142321]/12 bg-white hover:border-[#155a50] text-[#4e615e] hover:text-[#155a50] flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
              title="系统偏好设置"
              aria-label="系统偏好设置"
            >
              <IconSettingsGear />
            </button>
          </div>
        </div>
      </header>

      {/* ============================================================
         主内容舞台 (100% 释放横向视宽)
         ============================================================ */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 md:pb-12">
        {/* 1. 彩票模块 */}
        {activeTab === 'lottery' && (
          <div className="space-y-6 animate-fade-in">
            <LotteryView />
          </div>
        )}

        {/* 2. 原型模块 */}
        {activeTab === 'avatar' && (
          !chart ? (
            <div className="py-4 sm:py-8">
              <BirthForm onQuickLoadSample={handleQuickLoadSample} />
            </div>
          ) : (
            <div className="space-y-5 animate-fade-in">
              {renderNatalStatusBar()}

              {/* 三段式子模块切换 */}
              <div className="flex items-center justify-center">
                <div className="p-1.5 rounded-2xl bg-[#fcfbf7]/90 border border-[#142321]/10 shadow-2xs flex items-center gap-1.5 flex-wrap justify-center">
                  <button
                    type="button"
                    onClick={() => setAvatarSubTab('persona')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl font-serif-sc text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      avatarSubTab === 'persona'
                        ? 'bg-[#155a50] text-white shadow-xs'
                        : 'text-[#4e615e] hover:text-[#142321] hover:bg-[#efe8da]/60'
                    }`}
                  >
                    <IconStarSpark />
                    <span>命运原型</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono tnum ${
                        avatarSubTab === 'persona'
                          ? 'bg-white/20 text-white'
                          : 'bg-[#155a50]/10 text-[#155a50]'
                      }`}
                    >
                      160格
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAvatarSubTab('mbti')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl font-serif-sc text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      avatarSubTab === 'mbti'
                        ? 'bg-[#155a50] text-white shadow-xs'
                        : 'text-[#4e615e] hover:text-[#142321] hover:bg-[#efe8da]/60'
                    }`}
                  >
                    <IconResonance />
                    <span>MBTI×全息</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-serif ${
                        avatarSubTab === 'mbti'
                          ? 'bg-[#d6b26e] text-[#142321] font-bold'
                          : 'bg-[#b88228]/15 text-[#7d5318]'
                      }`}
                    >
                      共振
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAvatarSubTab('chat')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl font-serif-sc text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      avatarSubTab === 'chat'
                        ? 'bg-[#155a50] text-white shadow-xs'
                        : 'text-[#4e615e] hover:text-[#142321] hover:bg-[#efe8da]/60'
                    }`}
                  >
                    <IconChatScroll />
                    <span>分身问策</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                        avatarSubTab === 'chat'
                          ? 'bg-white/20 text-white'
                          : 'bg-[#155a50]/10 text-[#155a50]'
                      }`}
                    >
                      AI
                    </span>
                  </button>
                </div>
              </div>

              {avatarSubTab === 'persona' && <DestinyAvatar />}
              {avatarSubTab === 'mbti' && <MBTIAnalysisView />}
              {avatarSubTab === 'chat' && <DestinyChat />}
            </div>
          )
        )}

        {/* 3. 时运指南模块 */}
        {activeTab === 'fortune' && (
          !chart ? (
            <div className="py-4 sm:py-8">
              <BirthForm onQuickLoadSample={handleQuickLoadSample} />
            </div>
          ) : (
            <div className="space-y-5 animate-fade-in">
              {renderNatalStatusBar()}

              {/* 二段式子模块切换 */}
              <div className="flex items-center justify-center">
                <div className="p-1.5 rounded-2xl bg-[#fcfbf7]/90 border border-[#142321]/10 shadow-2xs flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFortuneSubTab('daily')}
                    className={`flex items-center gap-2 px-5 py-2 rounded-xl font-serif-sc text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      fortuneSubTab === 'daily'
                        ? 'bg-[#155a50] text-white shadow-xs'
                        : 'text-[#4e615e] hover:text-[#142321] hover:bg-[#efe8da]/60'
                    }`}
                  >
                    <IconSundialCompass />
                    <span>今日岁时</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-serif ${
                        fortuneSubTab === 'daily'
                          ? 'bg-white/20 text-white'
                          : 'bg-[#155a50]/10 text-[#155a50]'
                      }`}
                    >
                      流日
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFortuneSubTab('yearly')}
                    className={`flex items-center gap-2 px-5 py-2 rounded-xl font-serif-sc text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      fortuneSubTab === 'yearly'
                        ? 'bg-[#155a50] text-white shadow-xs'
                        : 'text-[#4e615e] hover:text-[#142321] hover:bg-[#efe8da]/60'
                    }`}
                  >
                    <IconStarSpark />
                    <span>流年岁君</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-serif ${
                        fortuneSubTab === 'yearly'
                          ? 'bg-[#d6b26e] text-[#142321] font-bold'
                          : 'bg-[#b88228]/15 text-[#7d5318]'
                      }`}
                    >
                      大运
                    </span>
                  </button>
                </div>
              </div>

              {fortuneSubTab === 'daily' && <DailyFortune />}
              {fortuneSubTab === 'yearly' && <YearlyFortune />}
            </div>
          )
        )}
      </main>

      {/* ============================================================
         极简宋韵页脚落款 (Colophon)
         ============================================================ */}
      <footer className="hidden md:block relative z-10 border-t border-[#142321]/8 bg-[#f3ecdf]/65 py-4 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-[11px] font-serif text-[#82918e]">
          <span>玄机 · 宋韵数理与紫微全息观象台</span>
          <span>所有命盘推演均在本地浏览器安全运算</span>
        </div>
      </footer>

      {/* ============================================================
         移动端底部灵枢悬浮坞 (Mobile Bottom Dock)
         ============================================================ */}
      <nav
        aria-label="移动端主导航"
        className="md:hidden fixed bottom-3 inset-x-3 z-40 rounded-2xl bg-[#fcfbf7]/92 backdrop-blur-xl border border-[#142321]/12 shadow-[0_12px_32px_rgba(20,35,33,0.16)] p-1.5 grid grid-cols-3 gap-1"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.key
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setActiveTab(item.key)}
              className={`
                flex flex-col items-center justify-center py-2 rounded-xl transition-all cursor-pointer
                ${isActive
                  ? 'bg-[#155a50] text-white font-bold shadow-xs'
                  : 'text-[#4e615e] hover:bg-[#efe8da]/60'
                }
              `}
            >
              <span className={isActive ? 'text-[#f0d59c]' : 'text-[#155a50]'}>
                {item.renderIcon()}
              </span>
              <span className="text-[11px] font-serif-sc mt-1">{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* ============================================================
         本命灵枢 · 快速立盘与更换生辰弹窗
         ============================================================ */}
      {showBirthModal && (
        <div
          className="fixed inset-0 z-50 bg-[#142321]/45 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in overflow-y-auto"
          onClick={() => setShowBirthModal(false)}
        >
          <div
            className="w-full max-w-xl relative my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowBirthModal(false)}
              className="absolute top-5 right-5 z-20 w-8 h-8 rounded-full bg-[#efe8da] text-[#4e615e] hover:bg-[#dcd3c1] flex items-center justify-center text-xs font-bold cursor-pointer"
              aria-label="关闭排盘弹窗"
            >
              ✕
            </button>
            <BirthForm
              compact
              onSuccess={() => {
                setShowBirthModal(false)
                if (activeTab === 'lottery') {
                  setActiveTab('avatar')
                }
              }}
            />
          </div>
        </div>
      )}

      {/* ============================================================
         系统偏好设置弹窗
         ============================================================ */}
      {showSettings && (
        <div
          className="fixed inset-0 z-50 bg-[#142321]/45 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={(e) => e.target === e.currentTarget && setShowSettings(false)}
        >
          <div className="w-full max-w-md">
            <SettingsPanel onClose={() => setShowSettings(false)} />
          </div>
        </div>
      )}

      {/* ============================================================
         FAQ 帮助与说明弹窗
         ============================================================ */}
      {showFAQ && (
        <div
          className="fixed inset-0 z-50 bg-[#142321]/45 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowFAQ(false)}
        >
          <div
            className="w-full max-w-lg song-card-framed p-6 sm:p-7 space-y-4 text-[#142321]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#142321]/10">
              <div className="flex items-center gap-2.5">
                <span className="xuanji-seal text-xs">玄机问答</span>
                <h3 className="font-serif-sc font-bold text-lg">核心功能与算法说明</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowFAQ(false)}
                className="w-7 h-7 rounded-full bg-[#efe8da] text-[#4e615e] flex items-center justify-center text-xs hover:bg-[#dcd3c1] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3.5 text-xs sm:text-sm text-[#4e615e] leading-relaxed font-serif max-h-[60vh] overflow-y-auto pr-1 custom-scrollbar">
              <div className="p-3.5 rounded-2xl song-well">
                <strong className="text-[#142321] block font-serif-sc mb-1">
                  Q1: 彩票走势模型与周易起卦是如何运作的？
                </strong>
                <p>
                  分位走势大表直连国家体彩与福彩官方真实开奖公告，提供行业级遗漏、平均遗漏、最大连出等四行统计模型；周易起卦融合六爻掷钱、梅花易数报数与紫微灵签，兼具数理量化与东方仪式体验。
                </p>
              </div>
              <div className="p-3.5 rounded-2xl song-well">
                <strong className="text-[#142321] block font-serif-sc mb-1">
                  Q2: 命运原型（160 种分身）与 MBTI 如何共振？
                </strong>
                <p>
                  基于中州派紫微斗数命宫十四主星庙旺利陷与三方四正格局，提炼 160 种人格原型与六维能量雷达，并与 MBTI 认知功能栈进行双维全息映射。
                </p>
              </div>
              <div className="p-3.5 rounded-2xl song-well">
                <strong className="text-[#142321] block font-serif-sc mb-1">
                  Q3: 时运指南如何推演每日流日与流年？
                </strong>
                <p>
                  依据您的命盘基准与当前公历/农历干支流日，演算流日四化（禄权科忌）、十二时辰吉凶宜忌及年度大运叠宫走势，助您顺应天时进退。
                </p>
              </div>
              <div className="p-3.5 rounded-2xl song-well">
                <strong className="text-[#142321] block font-serif-sc mb-1">
                  Q4: 生辰输入后数据是否安全？
                </strong>
                <p>
                  系统输入公历后自动在本地浏览器完成太阴历与晚子时换算，您的个人生辰与排盘运算全程保存在本地沙盒中。
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowFAQ(false)}
              className="w-full btn-xuanji py-2.5 rounded-xl text-xs font-serif-sc font-bold cursor-pointer"
            >
              我知道了
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
