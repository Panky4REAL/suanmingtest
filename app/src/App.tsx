/* ============================================================
   玄机 (XuanJi) - 核心应用架构
   精简专注版 (三大核心模块)：
   1. 🎱 彩票 (官方分位走势大表、算法规律推荐、周易互动起卦)
   2. 🎭 原型 (160种命运分身原型画像、MBTI全息分析、分身AI实时对话)
   3. 📅 时运指南 (每日流日吉凶宜忌、当年大运流年四化)
   ============================================================ */

import { useState } from 'react'
import { BirthForm } from '@/components/BirthForm'
import { SettingsPanel } from '@/components/SettingsPanel'
import { YearlyFortune, DailyFortune } from '@/components/fortune'
import { DestinyAvatar } from '@/components/avatar'
import { DestinyChat } from '@/components/chat'
import { MBTIAnalysisView } from '@/components/mbti'
import { LotteryView } from '@/components/lottery'
import { useChartStore } from '@/stores'
import { generateChart, type BirthInfo } from '@/lib/astro'

export type TabType = 'lottery' | 'avatar' | 'fortune'

const NAV_ITEMS: Array<{
  key: TabType
  label: string
  sublabel: string
  icon: string
  badge?: string
}> = [
  { key: 'lottery', label: '彩票', sublabel: 'Lottery & Trends', icon: '🎱', badge: '走势' },
  { key: 'avatar', label: '原型', sublabel: 'Mind & Archetype', icon: '🎭', badge: '全息' },
  { key: 'fortune', label: '时运指南', sublabel: 'Daily & Yearly', icon: '📅', badge: '时运' },
]

export default function App() {
  const { chart, birthInfo, clear, setBirthInfo, setChart } = useChartStore()

  // 核心一级导航：三大核心功能，默认直接进入彩票模块
  const [activeTab, setActiveTab] = useState<TabType>('lottery')

  // 子功能状态
  const [avatarSubTab, setAvatarSubTab] = useState<'persona' | 'mbti' | 'chat'>('persona')
  const [fortuneSubTab, setFortuneSubTab] = useState<'daily' | 'yearly'>('daily')

  // 全局弹窗
  const [showSettings, setShowSettings] = useState(false)
  const [showFAQ, setShowFAQ] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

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

  return (
    <div className="min-h-screen flex bg-[#f4eddf] text-[#1e2f34] overflow-x-hidden font-sans selection:bg-[#176f63]/20">
      {/* 宣纸水墨背景光晕 */}
      <div className="fixed inset-0 da-parchment-texture pointer-events-none opacity-60 z-0" />
      <div className="fixed -top-24 -left-24 w-96 h-96 ink-wash-circle bg-[#176f63]/10 z-0" />
      <div className="fixed top-1/3 -right-24 w-80 h-80 ink-wash-circle bg-[#c58a28]/10 z-0" />

      {/* ============================================================
         左侧边栏 (Desktop Sidebar) - 三大核心导航
         ============================================================ */}
      <aside
        className={`
          hidden md:flex flex-col shrink-0 z-30 h-screen sticky top-0
          border-r border-[#176f63]/16 transition-all duration-200
          ${sidebarCollapsed ? 'w-[72px]' : 'w-[230px]'}
        `}
        style={{
          background: 'linear-gradient(180deg, #e6f1eb 0%, #f7f1e7 52%, #f6e6d8 100%)',
          boxShadow: 'inset -1px 0 0 rgba(23,111,99,0.12), 18px 0 60px rgba(133,92,46,0.06)',
        }}
      >
        {/* 顶部 Logo 与品牌标 */}
        <div className="relative border-b border-[#176f63]/15 px-3 py-4 group">
          <button
            type="button"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="absolute top-3.5 right-2 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-[#176f63]/20 bg-[#fffdf8]/80 text-[#55736b] hover:text-[#176f63] hover:border-[#176f63] transition-colors cursor-pointer"
            title={sidebarCollapsed ? '展开边栏' : '收起边栏'}
          >
            <svg className={`w-3.5 h-3.5 transition-transform ${sidebarCollapsed ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <div className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-2.5'}`}>
            <div className="w-10 h-10 rounded-2xl bg-[#176f63] border border-[#176f63]/25 flex items-center justify-center shadow-xs shrink-0 text-white">
              <span className="font-serif-sc font-black text-xl">玄</span>
            </div>

            {!sidebarCollapsed && (
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-bold font-serif-sc tracking-tight text-[#24453f] truncate">
                  玄机
                </span>
                <span className="text-[10px] text-[#6d8980] tracking-wider uppercase font-serif truncate">
                  XuanJi · 易数与命理
                </span>
              </div>
            )}
          </div>
        </div>

        {/* 核心三大导航菜单 */}
        <nav className="flex-1 overflow-y-auto p-2 space-y-1.5 custom-scrollbar">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.key
            return (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key)}
                className={`
                  w-full flex items-center gap-2.5 px-3 py-3.5 rounded-xl text-left transition-all duration-150 relative cursor-pointer
                  ${isActive
                    ? 'bg-[#176f63] text-white shadow-sm font-medium'
                    : 'text-[#55736b] hover:bg-white/60 hover:text-[#24453f]'
                  }
                  ${sidebarCollapsed ? 'justify-center px-2' : ''}
                `}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <span className="text-xl shrink-0">{item.icon}</span>
                {!sidebarCollapsed && (
                  <div className="flex-1 flex items-center justify-between min-w-0">
                    <div className="flex flex-col min-w-0">
                      <span className="text-[14px] font-serif-sc tracking-wide truncate font-bold">
                        {item.label}
                      </span>
                      <span className={`text-[10px] font-mono truncate ${isActive ? 'text-white/80' : 'text-[#879397]'}`}>
                        {item.sublabel}
                      </span>
                    </div>
                    {item.badge && (
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                        isActive ? 'bg-white/25 text-white' : 'bg-[#c58a28]/15 text-[#8A5B21]'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </div>
                )}
              </button>
            )
          })}
        </nav>

        {/* 底部设置偏好与说明 */}
        <div className="p-3 border-t border-[#176f63]/15">
          {!sidebarCollapsed ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowSettings(true)}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white/70 hover:bg-white text-xs font-serif-sc text-[#24453f] border border-[#dcd3c1] transition-all cursor-pointer shadow-2xs"
                title="系统偏好设置"
              >
                <span>⚙️</span>
                <span>设置偏好</span>
              </button>
              <button
                type="button"
                onClick={() => setShowFAQ(true)}
                className="flex items-center justify-center py-2 px-3 rounded-xl bg-white/70 hover:bg-white text-xs font-serif-sc text-[#55736b] border border-[#dcd3c1] transition-all cursor-pointer shadow-2xs"
                title="常见说明"
              >
                FAQ
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => setShowSettings(true)}
                className="w-9 h-9 rounded-xl bg-white/70 hover:bg-white text-xs text-[#24453f] border border-[#dcd3c1] flex items-center justify-center transition-all cursor-pointer shadow-2xs"
                title="系统偏好设置"
              >
                ⚙️
              </button>
              <button
                type="button"
                onClick={() => setShowFAQ(true)}
                className="w-9 h-9 rounded-xl bg-white/70 hover:bg-white text-[11px] font-bold text-[#55736b] border border-[#dcd3c1] flex items-center justify-center transition-all cursor-pointer shadow-2xs"
                title="常见说明"
              >
                ?
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* ============================================================
         移动端抽屉遮罩与侧边栏
         ============================================================ */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-64 h-full p-4 flex flex-col space-y-3"
            style={{
              background: 'linear-gradient(180deg, #e6f1eb 0%, #f7f1e7 52%, #f6e6d8 100%)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#176f63]/20">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#176f63] border border-[#176f63]/25 flex items-center justify-center text-white font-serif-sc font-black">
                  玄
                </div>
                <span className="font-serif-sc font-bold text-sm text-[#24453f]">玄机</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="w-7 h-7 rounded-full bg-white/70 text-[#52666a] flex items-center justify-center text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto space-y-1.5">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.key}
                  onClick={() => {
                    setActiveTab(item.key)
                    setMobileMenuOpen(false)
                  }}
                  className={`
                    w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left text-sm font-serif-sc cursor-pointer
                    ${activeTab === item.key ? 'bg-[#176f63] text-white font-bold' : 'text-[#55736b] hover:bg-white/50'}
                  `}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>

            <div className="pt-2 border-t border-[#176f63]/20 flex gap-2">
              <button
                onClick={() => {
                  setShowSettings(true)
                  setMobileMenuOpen(false)
                }}
                className="flex-1 py-2 rounded-xl bg-white text-xs font-serif-sc text-[#24453f] border border-[#dcd3c1] flex items-center justify-center gap-1 cursor-pointer"
              >
                ⚙️ 设置偏好
              </button>
              <button
                onClick={() => {
                  setShowFAQ(true)
                  setMobileMenuOpen(false)
                }}
                className="flex-1 py-2 rounded-xl bg-white text-xs font-serif-sc text-[#55736b] border border-[#dcd3c1] flex items-center justify-center gap-1 cursor-pointer"
              >
                FAQ 说明
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
         主视窗容器
         ============================================================ */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen z-10">
        {/* 顶部状态栏 Header */}
        <header className="sticky top-0 z-20 backdrop-blur-md bg-[#f7f1e7]/85 border-b border-[#dcd3c1] px-4 sm:px-8 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* 移动端汉堡菜单按钮 */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden flex h-8 w-8 items-center justify-center rounded-xl border border-[#dcd3c1] bg-white text-[#24453f] cursor-pointer"
              aria-label="打开菜单"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {/* 当前页面标题与动态标语 */}
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif-sc font-bold text-base sm:text-lg text-[#1e2f34]">
                  {activeTab === 'lottery' && '彩票 · 官方走势与灵机推演'}
                  {activeTab === 'avatar' && (avatarSubTab === 'persona' ? '原型 · 命运人格与气场画像' : avatarSubTab === 'mbti' ? '原型 · MBTI全息共振' : '原型 · 分身AI对话解惑')}
                  {activeTab === 'fortune' && (fortuneSubTab === 'daily' ? '时运指南 · 每日流日吉凶宜忌' : '时运指南 · 年度大运四化吉凶')}
                </span>
                <span className="text-[10px] text-[#879397] font-serif hidden sm:inline-block">
                  · 玄机 AI 全息推演
                </span>
              </div>
            </div>
          </div>

          {/* 状态指示与快捷操作 */}
          <div className="flex items-center gap-2 sm:gap-3">
            {birthInfo ? (
              <div className="flex items-center gap-2 bg-white/80 border border-[#dcd3c1] px-3 py-1 rounded-full text-xs text-[#52666a]">
                <span className="w-2 h-2 rounded-full bg-[#176f63]" />
                <span className="font-mono">{birthInfo.year}年{birthInfo.month}月{birthInfo.day}日</span>
                <button
                  onClick={clear}
                  className="ml-1 text-[11px] text-[#176f63] font-semibold hover:underline cursor-pointer"
                >
                  重新排盘
                </button>
              </div>
            ) : (
              <button
                onClick={handleQuickLoadSample}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-serif border border-[#c58a28]/40 bg-[#c58a28]/10 text-[#8A5B21] hover:bg-[#c58a28]/20 transition-colors cursor-pointer"
              >
                <span>✦ 体验经典示例盘</span>
              </button>
            )}

            <button
              onClick={() => setShowFAQ(true)}
              className="px-2.5 py-1 rounded-lg text-xs font-serif text-[#52666a] hover:text-[#176f63] hover:bg-white/60 transition-colors cursor-pointer"
              title="帮助与说明"
            >
              FAQ
            </button>

            <button
              onClick={() => setShowSettings(true)}
              className="w-8 h-8 rounded-full border border-[#dcd3c1] bg-white flex items-center justify-center text-xs text-[#52666a] hover:text-[#176f63] hover:border-[#176f63] transition-colors cursor-pointer"
              title="偏好设置"
            >
              ⚙️
            </button>
          </div>
        </header>

        {/* 主内容区域 */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-20 md:pb-8 max-w-7xl mx-auto w-full">
          {/* ============================================================
             1. 彩票 (包含分位走势大表、算法规律推荐、周易互动起卦)
             ============================================================ */}
          {activeTab === 'lottery' && (
            <div className="space-y-6 animate-fade-in">
              <LotteryView />
            </div>
          )}

          {/* ============================================================
             2. 原型 (包含命运原型、MBTI全息分析、分身AI对话)
             ============================================================ */}
          {activeTab === 'avatar' && (
            !chart ? (
              <div className="flex flex-col items-center justify-center min-h-[65vh]">
                <BirthForm onQuickLoadSample={handleQuickLoadSample} />
              </div>
            ) : (
              <div className="space-y-6 animate-fade-in">
                {/* 顶部三段式子导航 */}
                <div className="flex items-center justify-center">
                  <div className="p-1 rounded-2xl bg-white/80 border border-[#dcd3c1] shadow-2xs flex items-center gap-1.5">
                    <button
                      onClick={() => setAvatarSubTab('persona')}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-serif-sc text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                        avatarSubTab === 'persona'
                          ? 'bg-[#176f63] text-white shadow-xs'
                          : 'text-[#55736b] hover:text-[#1e2f34] hover:bg-black/5'
                      }`}
                    >
                      <span>🎭</span>
                      <span>命运原型</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20 font-mono">160种</span>
                    </button>

                    <button
                      onClick={() => setAvatarSubTab('mbti')}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-serif-sc text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                        avatarSubTab === 'mbti'
                          ? 'bg-[#176f63] text-white shadow-xs'
                          : 'text-[#55736b] hover:text-[#1e2f34] hover:bg-black/5'
                      }`}
                    >
                      <span>🧠</span>
                      <span>MBTI×全息</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#c58a28] text-white font-mono">共振</span>
                    </button>

                    <button
                      onClick={() => setAvatarSubTab('chat')}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-serif-sc text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                        avatarSubTab === 'chat'
                          ? 'bg-[#176f63] text-white shadow-xs'
                          : 'text-[#55736b] hover:text-[#1e2f34] hover:bg-black/5'
                      }`}
                    >
                      <span>💬</span>
                      <span>分身对话</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#176f63]/20 text-[#176f63] font-mono">AI</span>
                    </button>
                  </div>
                </div>

                {avatarSubTab === 'persona' && <DestinyAvatar />}
                {avatarSubTab === 'mbti' && <MBTIAnalysisView />}
                {avatarSubTab === 'chat' && <DestinyChat />}
              </div>
            )
          )}

          {/* ============================================================
             3. 时运指南 (包含每日流日吉凶宜忌、年度大运四化)
             ============================================================ */}
          {activeTab === 'fortune' && (
            !chart ? (
              <div className="flex flex-col items-center justify-center min-h-[65vh]">
                <BirthForm onQuickLoadSample={handleQuickLoadSample} />
              </div>
            ) : (
              <div className="space-y-6 animate-fade-in">
                {/* 顶部二段式时运子导航 */}
                <div className="flex items-center justify-center">
                  <div className="p-1 rounded-2xl bg-white/80 border border-[#dcd3c1] shadow-2xs flex items-center gap-1.5">
                    <button
                      onClick={() => setFortuneSubTab('daily')}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-serif-sc text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                        fortuneSubTab === 'daily'
                          ? 'bg-[#176f63] text-white shadow-xs'
                          : 'text-[#55736b] hover:text-[#1e2f34] hover:bg-black/5'
                      }`}
                    >
                      <span>📅</span>
                      <span>每日流日</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#176f63]/20 text-[#176f63] font-mono">今日</span>
                    </button>

                    <button
                      onClick={() => setFortuneSubTab('yearly')}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-serif-sc text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                        fortuneSubTab === 'yearly'
                          ? 'bg-[#176f63] text-white shadow-xs'
                          : 'text-[#55736b] hover:text-[#1e2f34] hover:bg-black/5'
                      }`}
                    >
                      <span>🌀</span>
                      <span>年度大运</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#c58a28] text-white font-mono">流年</span>
                    </button>
                  </div>
                </div>

                {fortuneSubTab === 'daily' && <DailyFortune />}
                {fortuneSubTab === 'yearly' && <YearlyFortune />}
              </div>
            )
          )}
        </main>
      </div>

      {/* ============================================================
         设置弹窗 (Settings Modal)
         ============================================================ */}
      {showSettings && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={(e) => e.target === e.currentTarget && setShowSettings(false)}
        >
          <div className="w-full max-w-md">
            <SettingsPanel onClose={() => setShowSettings(false)} />
          </div>
        </div>
      )}

      {/* ============================================================
         FAQ 帮助与使用说明弹窗
         ============================================================ */}
      {showFAQ && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowFAQ(false)}
        >
          <div
            className="w-full max-w-lg bg-white/95 backdrop-blur-md border border-[#dcd3c1] rounded-3xl p-6 shadow-xl space-y-4 text-[#1e2f34]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#dcd3c1]/70">
              <div className="flex items-center gap-2">
                <span className="xuanji-seal text-xs">玄机问答</span>
                <h3 className="font-serif-sc font-bold text-lg">核心功能说明</h3>
              </div>
              <button
                onClick={() => setShowFAQ(false)}
                className="w-7 h-7 rounded-full bg-[#f7f1e7] text-[#52666a] flex items-center justify-center text-xs hover:bg-[#dcd3c1] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-[#52666a] leading-relaxed font-serif max-h-[60vh] overflow-y-auto pr-1 custom-scrollbar">
              <div>
                <strong className="text-[#1e2f34] block font-serif-sc">Q1: 彩票走势模型与周易起卦是如何运作的？</strong>
                <p className="mt-0.5">
                  分位走势大表严密对接国家体彩与福彩官方每日真实开奖公告，提供行业级分位遗漏、平均遗漏、最大连出等四行统计模型；周易起卦则结合传统六爻掷钱、梅花易数报数与紫微灵签，兼顾科学大数据量化与传统易理互动。
                </p>
              </div>
              <div>
                <strong className="text-[#1e2f34] block font-serif-sc">Q2: 命运原型（160 种分身）是如何推演的？</strong>
                <p className="mt-0.5">
                  结合紫微斗数命宫十四主星庙旺利陷、三方四正格局与年干四化，映射出 160 种人格原型画像与六维能量雷达，并支持与心理学 MBTI 八维认知功能深度共振。
                </p>
              </div>
              <div>
                <strong className="text-[#1e2f34] block font-serif-sc">Q3: 时运指南如何推演流日与大运？</strong>
                <p className="mt-0.5">
                  时运指南根据您的命盘基准与当前真实公历/农历流日，测算流日禄权科忌、时辰吉凶宜忌与年度大运四化交汇，助您顺应天时规避风险。
                </p>
              </div>
              <div>
                <strong className="text-[#1e2f34] block font-serif-sc">Q4: 出生时间需要换算阴历吗？</strong>
                <p className="mt-0.5">
                  不需要手动转换。输入公历阳历时间后，系统会自动精确换算农历太阴历、节气与晚子时换日规则，确保排盘准确无误。
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowFAQ(false)}
              className="w-full btn-xuanji py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
            >
              我知道了
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
