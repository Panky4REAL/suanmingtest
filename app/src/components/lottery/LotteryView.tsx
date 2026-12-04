/* ============================================================
   玄机 · 福彩体彩走势图鉴与双轨选号主视图 (LotteryView)
   - 紧凑建筑级「观星推数眉栏」+ 凹槽分段切换坞
   - 包含三大核心板块：
     1. 分位走势大表 (全维分位走势大表 + 冷热遗漏)
     2. 算法规律推荐 (和值均值回归、冷热温码、邻重号、012路余数)
     3. 周易互动起卦 (六爻掷铜钱、梅花易数报数、紫微摇签)
   ============================================================ */

import { useState, type ReactNode } from 'react'
import { LotteryTrendChart } from './LotteryTrendChart'
import { AlgorithmicPicker } from './AlgorithmicPicker'
import { MetaphysicalPicker } from './MetaphysicalPicker'

type ActiveSection = 'trends' | 'algorithmic' | 'metaphysical'

function IconTrendMatrix() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 10h18M9 4v16M15 10v10" />
    </svg>
  )
}

function IconQuantAlgo() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 17l5-5 4 4 7-8" />
      <circle cx="9" cy="12" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="13" cy="16" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="20" cy="8" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  )
}

function IconHexagram() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
      <path d="M5 6h14M5 10h5.5M13.5 10H19M5 14h14M5 18h5.5M13.5 18H19" />
    </svg>
  )
}

const SECTION_TABS: Array<{
  key: ActiveSection
  label: string
  badge?: string
  renderIcon: () => ReactNode
}> = [
  { key: 'trends', label: '分位走势大表', renderIcon: () => <IconTrendMatrix /> },
  { key: 'algorithmic', label: '算法规律推荐', badge: '量化', renderIcon: () => <IconQuantAlgo /> },
  { key: 'metaphysical', label: '周易互动起卦', badge: '互动', renderIcon: () => <IconHexagram /> },
]

export function LotteryView() {
  const [section, setSection] = useState<ActiveSection>('trends')

  return (
    <div className="w-full space-y-5 animate-fade-in">
      {/* 左右分栏「观星推数眉栏」 */}
      <div className="song-card p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="xuanji-seal text-[11px]">彩数易理</span>
            <h2 className="text-lg sm:text-xl font-bold font-serif-sc text-[#142321] tracking-tight">
              天数机变 · 走势与定数推演
            </h2>
          </div>
          <p className="text-xs text-[#4e615e] font-serif">
            官方真实开奖走势 · 科学量化模型 · 周易亲手起卦
          </p>
        </div>

        {/* 凹槽分段切换坞 */}
        <div className="bg-[#efe8da]/85 p-1 rounded-2xl border border-[#142321]/8 flex items-center gap-1 flex-wrap sm:flex-nowrap self-start lg:self-auto">
          {SECTION_TABS.map((tab) => {
            const isActive = section === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSection(tab.key)}
                className={`
                  flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl font-serif-sc text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer
                  ${isActive
                    ? 'bg-[#155a50] text-white shadow-[0_4px_12px_-2px_rgba(21,90,80,0.35)]'
                    : 'text-[#4e615e] hover:text-[#142321] hover:bg-white/60'
                  }
                `}
              >
                <span className={isActive ? 'text-[#f0d59c]' : 'text-[#155a50]'}>
                  {tab.renderIcon()}
                </span>
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-serif ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : tab.key === 'metaphysical'
                        ? 'bg-[#b88228]/18 text-[#7d5318]'
                        : 'bg-[#155a50]/10 text-[#155a50]'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* 内容主体 */}
      {section === 'trends' && <LotteryTrendChart />}
      {section === 'algorithmic' && <AlgorithmicPicker />}
      {section === 'metaphysical' && <MetaphysicalPicker />}
    </div>
  )
}
