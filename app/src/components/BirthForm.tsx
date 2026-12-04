/* ============================================================
   立盘定象 · 紫微生辰排演工作台 (BirthForm)
   宋韵双栏观象台设计：左侧天文历法与典藏案例，右侧生辰排演表单
   ============================================================ */

import { useState } from 'react'
import { Button, Input, Select } from '@/components/ui'
import { generateChart, getShichenOptions, type BirthInfo, type Gender } from '@/lib/astro'
import { useChartStore, useProfileStore } from '@/stores'

const currentYear = new Date().getFullYear()

const YEAR_OPTIONS = Array.from({ length: 100 }, (_, i) => ({
  value: currentYear - i,
  label: `${currentYear - i} 年`,
}))

const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => ({
  value: i + 1,
  label: `${i + 1} 月`,
}))

const DAY_OPTIONS = Array.from({ length: 31 }, (_, i) => ({
  value: i + 1,
  label: `${i + 1} 日`,
}))

const HOUR_OPTIONS = getShichenOptions()

const GENDER_OPTIONS: Array<{ value: Gender; label: string }> = [
  { value: 'male', label: '乾造 · 男命' },
  { value: 'female', label: '坤造 · 女命' },
]

const CLASSIC_PRESETS: Array<{
  title: string
  tag: string
  desc: string
  info: BirthInfo
}> = [
  {
    title: '壬申 · 机梁清贵格',
    tag: '1992.08.15 午时',
    desc: '天同天梁照命，谋定后动',
    info: { year: 1992, month: 8, day: 15, hour: 12, gender: 'male' },
  },
  {
    title: '乙亥 · 紫微统御格',
    tag: '1995.08.18 午时',
    desc: '中宫星曜稳重，宏观破局',
    info: { year: 1995, month: 8, day: 18, hour: 12, gender: 'female' },
  },
  {
    title: '戊寅 · 日月并明格',
    tag: '1998.05.06 辰时',
    desc: '光辉朗照三方，行动力强',
    info: { year: 1998, month: 5, day: 6, hour: 8, gender: 'male' },
  },
]

interface BirthFormProps {
  onQuickLoadSample?: () => void
  onSuccess?: () => void
  compact?: boolean
}

export function BirthForm({ onQuickLoadSample, onSuccess, compact = false }: BirthFormProps) {
  const { birthInfo: currentBirth, setBirthInfo, setChart } = useChartStore()
  const { profiles, addHistory, setMBTIResult, mbtiType } = useProfileStore()

  const [name, setName] = useState('本人')
  const [year, setYear] = useState(currentBirth?.year ?? 1995)
  const [month, setMonth] = useState(currentBirth?.month ?? 8)
  const [day, setDay] = useState(currentBirth?.day ?? 18)
  const [hour, setHour] = useState(currentBirth?.hour ?? 12)
  const [gender, setGender] = useState<Gender>(currentBirth?.gender ?? 'male')
  const [city, setCity] = useState('')
  const [loading, setLoading] = useState(false)

  const commitChart = (info: BirthInfo, label: string) => {
    setLoading(true)
    try {
      const chart = generateChart(info)
      setBirthInfo(info)
      setChart(chart)

      const lifePalace = chart.palaces.find((p) => p.name === '命宫')
      const stars = lifePalace ? lifePalace.majorStars.map((s) => s.name) : []

      addHistory({
        name: label.trim() || '本命盘',
        birthInfo: info,
        lifePalaceMajorStars: stars,
        bureau: chart.fiveElementsClass || '五行局',
        zodiac: `${chart.chineseDate} · ${chart.solarDate}`,
        mbti: mbtiType,
      })

      onSuccess?.()
    } catch (error) {
      console.error('排盘失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    commitChart({ year, month, day, hour, gender }, name)
  }

  const handleSelectPreset = (preset: (typeof CLASSIC_PRESETS)[0]) => {
    setName(preset.title)
    setYear(preset.info.year)
    setMonth(preset.info.month)
    setDay(preset.info.day)
    setHour(preset.info.hour)
    setGender(preset.info.gender)
    commitChart(preset.info, preset.title)
  }

  const handleSelectProfile = (p: (typeof profiles)[0]) => {
    setName(p.name)
    setYear(p.year)
    setMonth(p.month)
    setDay(p.day)
    setHour(p.hour)
    setGender(p.gender)
    if (p.mbti) {
      setMBTIResult(p.mbti)
    }
  }

  return (
    <div
      className={`w-full ${
        compact ? 'max-w-xl' : 'max-w-5xl'
      } mx-auto song-card-framed overflow-hidden animate-fade-in`}
    >
      <div className={`grid grid-cols-1 ${compact ? '' : 'lg:grid-cols-12'}`}>
        {/* 左侧：宋韵天文观象说明与快捷典藏示例 (仅非紧凑模式显示) */}
        {!compact && (
          <div className="lg:col-span-5 relative p-7 sm:p-9 bg-gradient-to-br from-[#12453d] via-[#155a50] to-[#0f3932] text-[#f6f1e7] flex flex-col justify-between overflow-hidden">
            {/* 浑天星轨几何暗纹 */}
            <svg
              className="absolute -right-20 -bottom-20 w-72 h-72 text-[#d6b26e]/12 animate-spin-slow pointer-events-none"
              viewBox="0 0 200 200"
              fill="none"
            >
              <circle cx="100" cy="100" r="92" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 4" />
              <circle cx="100" cy="100" r="72" stroke="currentColor" strokeWidth="0.8" />
              <circle cx="100" cy="100" r="48" stroke="currentColor" strokeWidth="0.6" strokeDasharray="2 3" />
              <line x1="100" y1="8" x2="100" y2="192" stroke="currentColor" strokeWidth="0.5" />
              <line x1="8" y1="100" x2="192" y2="100" stroke="currentColor" strokeWidth="0.5" />
              <line x1="35" y1="35" x2="165" y2="165" stroke="currentColor" strokeWidth="0.4" />
              <line x1="165" y1="35" x2="35" y2="165" stroke="currentColor" strokeWidth="0.4" />
            </svg>

            <div className="relative z-10 space-y-5">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md border border-[#d6b26e]/50 bg-[#d6b26e]/15 text-[#f0d59c] text-[11px] font-serif-sc tracking-widest">
                  中州安星诀
                </span>
                <span className="text-[11px] font-mono text-white/55 tracking-wider">
                  ASTROLABE STUDIO
                </span>
              </div>

              <div className="space-y-2.5">
                <h2 className="text-2xl sm:text-3xl font-bold font-serif-sc tracking-tight text-white leading-snug">
                  立盘定象
                  <span className="block text-lg font-normal text-[#d6b26e] mt-1">
                    开启本命原型与流日岁运
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-white/75 leading-relaxed font-serif">
                  输入公历（阳历）生辰，引擎将自动换算太阴农历、节气干支与晚子时换日规则，为您推演 160 种星曜原型、MBTI 全息共振及每日流日岁运。
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1 text-[11px]">
                <div className="p-3 rounded-xl bg-white/8 border border-white/10">
                  <div className="text-[#f0d59c] font-serif-sc font-bold">精准转农历</div>
                  <div className="text-white/65 mt-0.5">自动处理闰月与晚子时</div>
                </div>
                <div className="p-3 rounded-xl bg-white/8 border border-white/10">
                  <div className="text-[#f0d59c] font-serif-sc font-bold">本地隐私沙盒</div>
                  <div className="text-white/65 mt-0.5">生辰仅存于当前设备</div>
                </div>
              </div>
            </div>

            {/* 典藏示例快捷体验 */}
            <div className="relative z-10 mt-8 pt-5 border-t border-white/12 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-serif-sc tracking-widest text-[#f0d59c]">
                  初次体验 · 典藏样例一键载入
                </span>
                {onQuickLoadSample && (
                  <button
                    type="button"
                    onClick={onQuickLoadSample}
                    className="text-[11px] text-white/70 hover:text-white underline underline-offset-2 cursor-pointer"
                  >
                    快速载入
                  </button>
                )}
              </div>

              <div className="space-y-2">
                {CLASSIC_PRESETS.map((preset) => (
                  <button
                    key={preset.title}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/10 hover:border-[#d6b26e]/50 transition-all flex items-center justify-between gap-2 group cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-serif-sc font-bold text-white group-hover:text-[#f5dfa9] transition-colors">
                        {preset.title}
                      </div>
                      <div className="text-[11px] text-white/60 truncate mt-0.5">{preset.desc}</div>
                    </div>
                    <span className="text-[10px] font-mono tnum text-[#f0d59c]/85 shrink-0 px-2 py-0.5 rounded bg-black/20">
                      {preset.tag}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 右侧：精致排演表单 */}
        <form
          onSubmit={handleSubmit}
          className={`${compact ? 'p-6 sm:p-7' : 'lg:col-span-7 p-6 sm:p-9'} bg-[#fcfbf7] flex flex-col justify-between relative z-10`}
        >
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#142321]/10">
              <div>
                <div className="flex items-center gap-2">
                  <span className="xuanji-seal text-[11px]">排盘定宫</span>
                  <h3 className="text-lg sm:text-xl font-bold font-serif-sc text-[#142321]">
                    输入公历出生信息
                  </h3>
                </div>
                <p className="text-xs text-[#60726f] mt-1 font-serif">
                  一次排盘后，「原型」与「时运指南」将实时共享您的本命星象基准
                </p>
              </div>
              {compact && (
                <button
                  type="button"
                  onClick={() => handleSelectPreset(CLASSIC_PRESETS[0])}
                  className="text-xs px-3 py-1.5 rounded-xl bg-[#155a50]/10 text-[#155a50] font-serif-sc font-bold hover:bg-[#155a50]/18 transition-colors shrink-0 cursor-pointer"
                >
                  载入示例
                </button>
              )}
            </div>

            {/* 已有历史档案快速切换 */}
            {profiles.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
                <span className="text-[11px] font-serif text-[#82918e] shrink-0">快捷载入:</span>
                {profiles.slice(0, 6).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectProfile(p)}
                    className="px-2.5 py-1 rounded-full text-xs font-serif bg-[#f3ecdf] border border-[#142321]/10 text-[#142321] hover:border-[#155a50] hover:text-[#155a50] shrink-0 transition-colors cursor-pointer"
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            )}

            {/* 称谓 & 性别并排 */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-5">
                <Input
                  label="称谓 / 备注"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="例如：本人"
                />
              </div>

              <div className="sm:col-span-7 flex flex-col gap-1.5">
                <span className="text-xs font-serif-sc font-medium text-[#4e615e]">
                  命造性别（定顺逆大运）
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  {GENDER_OPTIONS.map((opt) => {
                    const active = gender === opt.value
                    return (
                      <label
                        key={opt.value}
                        className={`
                          relative py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5
                          cursor-pointer transition-all duration-200 border text-sm font-serif-sc font-semibold
                          ${active
                            ? 'bg-[#155a50] border-[#155a50] text-white shadow-xs'
                            : 'bg-white border-[#dcd3c1] text-[#4e615e] hover:border-[#155a50]/40'
                          }
                        `}
                      >
                        <input
                          type="radio"
                          name="gender"
                          value={opt.value}
                          checked={active}
                          onChange={() => setGender(opt.value)}
                          className="sr-only"
                        />
                        <span>{opt.label}</span>
                      </label>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* 出生公历日期 */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-serif-sc font-medium text-[#4e615e]">
                  出生公历（阳历）日期
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#155a50]/10 text-[#155a50] font-serif">
                  自动换算太阴农历
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <Select
                  options={YEAR_OPTIONS}
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                />
                <Select
                  options={MONTH_OPTIONS}
                  value={month}
                  onChange={(e) => setMonth(Number(e.target.value))}
                />
                <Select
                  options={DAY_OPTIONS}
                  value={day}
                  onChange={(e) => setDay(Number(e.target.value))}
                />
              </div>
            </div>

            {/* 出生时辰与出生地 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="出生时辰（23:00后晚子时归次日）"
                options={HOUR_OPTIONS}
                value={hour}
                onChange={(e) => setHour(Number(e.target.value))}
              />
              <Input
                label="出生城市（选填，真太阳时参考）"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="例如：北京、上海、成都"
              />
            </div>
          </div>

          {/* 提交按钮 */}
          <div className="pt-6 mt-6 border-t border-[#142321]/8 space-y-3">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full btn-xuanji font-serif-sc font-bold tracking-wider py-3.5 rounded-2xl cursor-pointer"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  正在推演十二宫星曜...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <span>立盘定象 · 开启全息推演</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </span>
              )}
            </Button>

            <p className="text-[11px] text-[#82918e] text-center font-serif">
              所有排盘推演完全在本地浏览器端离线计算，不上传您的个人隐私生辰
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}
