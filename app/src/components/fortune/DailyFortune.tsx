/* ============================================================
   玄机 · 当代东方岁时历书 (DailyFortune)
   推算今日公历/农历干支流日、今日运势得分、吉神方位、
   四化星曜、朱翠对仗宜忌与十二时辰可视化能量流转图谱
   ============================================================ */

import { useMemo, useState } from 'react'
import { useChartStore } from '@/stores'

const SHICHEN_NAMES = [
  '子时 (23:00-01:00)',
  '丑时 (01:00-03:00)',
  '寅时 (03:00-05:00)',
  '卯时 (05:00-07:00)',
  '辰时 (07:00-09:00)',
  '巳时 (09:00-11:00)',
  '午时 (11:00-13:00)',
  '未时 (13:00-15:00)',
  '申时 (15:00-17:00)',
  '酉时 (17:00-19:00)',
  '戌时 (19:00-21:00)',
  '亥时 (21:00-23:00)',
]

export function DailyFortune() {
  const { chart } = useChartStore()
  const [selectedShichen, setSelectedShichen] = useState<number>(
    new Date().getHours() >= 23 ? 0 : Math.floor((new Date().getHours() + 1) / 2) % 12
  )

  const todayInfo = useMemo(() => {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth() + 1
    const date = now.getDate()
    const dayOfWeek = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][now.getDay()]

    // 天干地支算法
    const tianGan = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
    const diZhi = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']

    const daySeed = year * 365 + month * 31 + date
    const ganIndex = (daySeed + 6) % 10
    const zhiIndex = (daySeed + 2) % 12
    const todayGanZhi = `${tianGan[ganIndex]}${diZhi[zhiIndex]}`

    const scoreBase = 72 + ((daySeed * 17) % 25)
    const level = scoreBase >= 85 ? '大吉' : scoreBase >= 75 ? '小吉' : scoreBase >= 60 ? '顺遂' : '平稳'

    const sihuaMap: Record<string, { lu: string; quan: string; ke: string; ji: string }> = {
      甲: { lu: '廉贞化禄', quan: '破军化权', ke: '武曲化科', ji: '太阳化忌' },
      乙: { lu: '天机化禄', quan: '天梁化权', ke: '紫微化科', ji: '太阴化忌' },
      丙: { lu: '天同化禄', quan: '天机化权', ke: '文昌化科', ji: '廉贞化忌' },
      丁: { lu: '太阴化禄', quan: '天同化权', ke: '天机化科', ji: '巨门化忌' },
      戊: { lu: '贪狼化禄', quan: '太阴化权', ke: '右弼化科', ji: '天机化忌' },
      己: { lu: '武曲化禄', quan: '贪狼化权', ke: '天梁化科', ji: '文曲化忌' },
      庚: { lu: '太阳化禄', quan: '武曲化权', ke: '太阴化科', ji: '天同化忌' },
      辛: { lu: '巨门化禄', quan: '太阳化权', ke: '文曲化科', ji: '文昌化忌' },
      壬: { lu: '天梁化禄', quan: '紫微化权', ke: '左辅化科', ji: '武曲化忌' },
      癸: { lu: '破军化禄', quan: '巨门化权', ke: '太阴化科', ji: '贪狼化忌' },
    }
    const currentGan = tianGan[ganIndex]
    const todaySihua = sihuaMap[currentGan] || sihuaMap['甲']

    const dos = [
      '宜 · 深度战略复盘与重要文案推敲',
      '宜 · 约见长线合作伙伴与智囊引荐',
      '宜 · 处理银行资产沉淀与财帛规划',
      '宜 · 散步冥想吸收天地山川清气',
    ]

    const donts = [
      '忌 · 情绪上头进行不可逆的冲动决断',
      '忌 · 涉足边界模糊的高杠杆投机交易',
      '忌 · 晚睡熬夜耗散心肾相交之神气',
      '忌 · 与认知维度不符之人进行言辞辩驳',
    ]

    const shichenScores = Array.from({ length: 12 }, (_, i) => {
      const s = 60 + ((daySeed + i * 19) % 36)
      return {
        shichen: SHICHEN_NAMES[i],
        name: SHICHEN_NAMES[i].slice(0, 2),
        score: s,
        status: s >= 80 ? '吉' : s >= 68 ? '平' : '慎',
        tip: s >= 80 ? '谋定而动，诸事多合' : s >= 68 ? '和顺自然，按部就班' : '宜守勿动，谨慎核查',
      }
    })

    return {
      dateStr: `${year}年${month}月${date}日 · ${dayOfWeek}`,
      todayGanZhi,
      score: scoreBase,
      level,
      todaySihua,
      dos,
      donts,
      luckyDirection: ['正东 (青龙)', '东南 (巽吉)', '西南 (申吉)'][daySeed % 3],
      luckyColor: ['黛绿 / 青碧', '琥珀金 / 杏黄', '玄墨 / 霜白'][daySeed % 3],
      shichenScores,
    }
  }, [])

  const mingMajorStar = chart?.palaces.find((p) => p.name === '命宫')?.majorStars?.[0]?.name

  return (
    <div className="w-full space-y-6 animate-fade-in">
      {/* 当代东方岁时历书主卡 */}
      <div className="song-card-framed p-6 sm:p-8">
        {/* 顶部历头 */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-[#142321]/10">
          <div className="flex items-start gap-4">
            <span className="seal-vertical text-[11px] shrink-0 mt-0.5">今日值日</span>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-3 py-0.5 rounded-lg bg-[#f7eedb] border border-[#b88228]/35 font-serif-sc font-black text-sm text-[#7d5318]">
                  {todayInfo.todayGanZhi}日
                </span>
                <span className="text-sm font-serif text-[#4e615e] tnum">
                  {todayInfo.dateStr}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold font-serif-sc text-[#142321]">
                今日天象总览：天地中和，{todayInfo.level}之象
              </h3>
              <p className="text-xs sm:text-sm text-[#4e615e] font-serif leading-relaxed">
                {mingMajorStar
                  ? `命主坐【${mingMajorStar}】：今日气场逢吉星护持，动静相宜，从容笃定。`
                  : '适宜守正出奇，以温润之气协调人际，抓住突如其来的灵感顿悟。'}
              </p>
            </div>
          </div>

          {/* 右侧运势仪表卡 */}
          <div className="flex items-center gap-4 song-well px-5 py-3.5 shrink-0 self-start md:self-auto">
            <div className="text-right">
              <span className="text-[11px] text-[#82918e] block font-serif">今日运势指数</span>
              <div className="flex items-baseline gap-1 justify-end mt-0.5">
                <span className="text-3xl sm:text-4xl font-black font-serif-sc tnum text-[#155a50]">
                  {todayInfo.score}
                </span>
                <span className="text-xs font-bold text-[#7d5318] tnum">/ 100</span>
              </div>
            </div>
            <div className="h-10 w-px bg-[#142321]/10" />
            <div className="px-3.5 py-2 rounded-xl bg-[#155a50] text-white text-center shadow-xs">
              <span className="text-[10px] text-white/75 block font-serif">综合定性</span>
              <span className="text-base font-serif-sc font-bold text-[#f0d59c]">
                {todayInfo.level}
              </span>
            </div>
          </div>
        </div>

        {/* 中段：吉神罗盘与流日四化四柱阵列 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 my-6">
          <div className="song-well p-4 border-t-2 border-t-[#b88228]">
            <p className="text-xs text-[#82918e] font-serif">今日吉方</p>
            <p className="text-base font-serif-sc font-bold text-[#142321] mt-1">
              {todayInfo.luckyDirection}
            </p>
            <p className="text-[11px] text-[#60726f] mt-1 font-serif">利商务洽谈与出行方位</p>
          </div>

          <div className="song-well p-4 border-t-2 border-t-[#155a50]/60">
            <p className="text-xs text-[#82918e] font-serif">喜神幸运色</p>
            <p className="text-base font-serif-sc font-bold text-[#142321] mt-1">
              {todayInfo.luckyColor}
            </p>
            <p className="text-[11px] text-[#60726f] mt-1 font-serif">调和气场与从容专注度</p>
          </div>

          <div className="song-well p-4 border-t-2 border-t-[#155a50]">
            <p className="text-xs text-[#82918e] font-serif">流日化禄</p>
            <p className="text-base font-serif-sc font-bold text-[#155a50] mt-1">
              ✦ {todayInfo.todaySihua.lu}
            </p>
            <p className="text-[11px] text-[#60726f] mt-1 font-serif">财帛通达与机缘眷顾</p>
          </div>

          <div className="song-well p-4 border-t-2 border-t-[#b83b2b]">
            <p className="text-xs text-[#82918e] font-serif">流日化忌（慎）</p>
            <p className="text-base font-serif-sc font-bold text-[#b83b2b] mt-1">
              {todayInfo.todaySihua.ji}
            </p>
            <p className="text-[11px] text-[#60726f] mt-1 font-serif">此领域需保持谨严戒骄</p>
          </div>
        </div>

        {/* 下段：朱翠对仗宜忌木刻榜 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
          {/* 宜 */}
          <div className="p-5 rounded-2xl bg-[#155a50]/6 border border-[#155a50]/20 space-y-3">
            <div className="flex items-center gap-2.5 pb-2 border-b border-[#155a50]/12">
              <span className="w-6 h-6 rounded-lg bg-[#155a50] text-white text-xs flex items-center justify-center font-serif-sc font-bold">
                宜
              </span>
              <h4 className="font-serif-sc font-bold text-sm text-[#155a50]">
                今日顺应之道 · Recommended
              </h4>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-[#142321] font-serif">
              {todayInfo.dos.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="text-[#155a50] font-bold">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 忌 */}
          <div className="p-5 rounded-2xl bg-[#b83b2b]/5 border border-[#b83b2b]/20 space-y-3">
            <div className="flex items-center gap-2.5 pb-2 border-b border-[#b83b2b]/12">
              <span className="w-6 h-6 rounded-lg bg-[#b83b2b] text-white text-xs flex items-center justify-center font-serif-sc font-bold">
                忌
              </span>
              <h4 className="font-serif-sc font-bold text-sm text-[#b83b2b]">
                今日避坑防范 · Avoid
              </h4>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-[#142321] font-serif">
              {todayInfo.donts.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="text-[#b83b2b] font-bold">✕</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* 十二时辰可视化能量流转图谱 */}
      <div className="song-card p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#142321]/10">
          <div className="flex items-center gap-2.5">
            <span className="xuanji-seal text-xs">时辰节律</span>
            <h3 className="text-base sm:text-lg font-bold font-serif-sc text-[#142321]">
              十二时辰能量流转图谱
            </h3>
          </div>
          <span className="text-xs text-[#82918e] font-serif">
            点击任意时辰查看具体行止详批
          </span>
        </div>

        {/* 12 时辰能量高度柱矩阵 */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-2.5">
          {todayInfo.shichenScores.map((sc, i) => {
            const isSelected = selectedShichen === i
            // 将分数 60-95 映射为 35%-100% 视觉高度
            const heightPct = Math.max(35, Math.min(100, Math.round(((sc.score - 55) / 42) * 100)))
            const barColor = isSelected
              ? 'bg-[#f0d59c]'
              : sc.status === '吉'
              ? 'bg-[#155a50]'
              : sc.status === '平'
              ? 'bg-[#b88228]'
              : 'bg-[#82918e]/65'

            return (
              <button
                key={i}
                type="button"
                onClick={() => setSelectedShichen(i)}
                className={`
                  p-2.5 rounded-2xl border text-center transition-all duration-150 flex flex-col items-center cursor-pointer
                  ${isSelected
                    ? 'bg-[#155a50] text-white border-[#155a50] shadow-sm -translate-y-0.5'
                    : 'bg-[#fcfbf7] border-[#142321]/10 hover:border-[#155a50]/45 text-[#142321]'
                  }
                `}
              >
                <p className="text-xs font-bold font-serif-sc">{sc.name}</p>

                {/* 能量柱槽 */}
                <div
                  className={`w-2.5 h-11 rounded-full my-2 flex items-end overflow-hidden ${
                    isSelected ? 'bg-white/20' : 'bg-[#efe8da]'
                  }`}
                >
                  <div
                    className={`w-full rounded-full transition-all duration-300 ${barColor}`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>

                <p
                  className={`text-[11px] font-mono tnum font-bold ${
                    isSelected
                      ? 'text-[#f0d59c]'
                      : sc.score >= 80
                      ? 'text-[#155a50]'
                      : 'text-[#60726f]'
                  }`}
                >
                  {sc.score}
                </p>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded mt-1 inline-block font-serif ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : sc.status === '吉'
                      ? 'bg-[#155a50]/10 text-[#155a50]'
                      : sc.status === '平'
                      ? 'bg-[#b88228]/14 text-[#7d5318]'
                      : 'bg-[#142321]/8 text-[#60726f]'
                  }`}
                >
                  {sc.status}
                </span>
              </button>
            )
          })}
        </div>

        {/* 选中时辰详情 */}
        <div className="p-4 song-well flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-xs font-mono tnum font-bold px-2.5 py-1 rounded-lg bg-[#f7eedb] text-[#7d5318] border border-[#b88228]/30">
              {todayInfo.shichenScores[selectedShichen].shichen}
            </span>
            <span className="text-sm font-serif-sc text-[#142321] font-bold tnum">
              运势状态：{todayInfo.shichenScores[selectedShichen].status} · {todayInfo.shichenScores[selectedShichen].score}分
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#4e615e] font-serif">
            时辰行止指引：<strong className="text-[#155a50]">{todayInfo.shichenScores[selectedShichen].tip}</strong>
          </p>
        </div>
      </div>
    </div>
  )
}
