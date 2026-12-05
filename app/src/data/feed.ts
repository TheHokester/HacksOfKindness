/*
  SafeTrase health-intelligence feed (ILLUSTRATIVE — NOT LIVE DATA).

  In production this would be the existing SafeTrase service, which already
  aggregates official sources. The privacy property that matters: data flows
  DOWN to the phone for a coarse area the user picked. Nothing about the
  person's wellbeing goes UP.
*/

export type Level = 1 | 2 | 3 | 4 | 5
export type Kind = 'resp' | 'heat' | 'air' | 'pollen'

export const LEVELS: Record<Level, { label: string; short: string }> = {
  5: { label: 'Very high', short: 'Very high' },
  4: { label: 'High', short: 'High' },
  3: { label: 'Moderate', short: 'Moderate' },
  2: { label: 'Low', short: 'Low' },
  1: { label: 'Very low', short: 'Very low' },
}

export const KINDS: Record<Kind, { title: string; source: string; desc: Record<Level, string> }> = {
  resp: {
    title: 'Respiratory illness',
    source: 'State health respiratory surveillance',
    desc: {
      5: 'Flu, COVID-19 and RSV very active nearby',
      4: 'Flu, COVID-19 and RSV cases rising nearby',
      3: 'Some flu, COVID-19 and RSV activity',
      2: 'Low activity nearby',
      1: 'Very little activity nearby',
    },
  },
  heat: {
    title: 'Heat',
    source: 'Bureau of Meteorology heatwave service',
    desc: {
      5: 'Severe heatwave conditions',
      4: 'Heatwave conditions today',
      3: 'Warmer than usual',
      2: 'Mild temperatures',
      1: 'Cool conditions',
    },
  },
  air: {
    title: 'Air quality',
    source: 'State air quality monitoring',
    desc: {
      5: 'Very poor. Heavy smoke or dust',
      4: 'Poor. Some smoke haze',
      3: 'Fair. Light haze in places',
      2: 'Good',
      1: 'Very good',
    },
  },
  pollen: {
    title: 'Pollen',
    source: 'AusPollen network',
    desc: {
      5: 'Extreme grass pollen',
      4: 'High grass pollen',
      3: 'Moderate pollen',
      2: 'Low pollen',
      1: 'Very low pollen',
    },
  },
}

export const KIND_ORDER: Kind[] = ['resp', 'heat', 'air', 'pollen']

export interface Region {
  id: string
  name: string
  area: string
  shift: number
}

export const REGIONS: Region[] = [
  { id: 'syd', name: 'Sydney', area: 'NSW', shift: 0 },
  { id: 'mel', name: 'Melbourne', area: 'VIC', shift: 3 },
  { id: 'bne', name: 'Brisbane', area: 'QLD', shift: 5 },
  { id: 'adl', name: 'Adelaide', area: 'SA', shift: 7 },
  { id: 'per', name: 'Perth', area: 'WA', shift: 9 },
  { id: 'hob', name: 'Hobart', area: 'TAS', shift: 11 },
  { id: 'cbr', name: 'Canberra', area: 'ACT', shift: 2 },
  { id: 'drw', name: 'Darwin', area: 'NT', shift: 6 },
]

// 14-day history for the reference region, oldest first; last value = today.
const BASE: Record<Kind, Level[]> = {
  resp: [3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4],
  heat: [2, 2, 3, 4, 4, 3, 2, 2, 3, 3, 4, 4, 3, 4],
  air: [1, 1, 2, 2, 3, 3, 2, 1, 1, 2, 3, 3, 2, 3],
  pollen: [3, 4, 3, 3, 2, 2, 3, 3, 4, 3, 3, 2, 2, 3],
}

export type Conditions = Record<Kind, Level>

function daysAgo(date: Date) {
  const a = new Date(date)
  a.setHours(12, 0, 0, 0)
  const b = new Date()
  b.setHours(12, 0, 0, 0)
  return Math.round((b.getTime() - a.getTime()) / 86400000)
}

export function regionById(id: string) {
  return REGIONS.find((r) => r.id === id) ?? REGIONS[0]
}

/** Conditions for a region on a given date (illustrative, deterministic). */
export function conditionsFor(regionId: string, date: Date = new Date()): Conditions {
  const r = regionById(regionId)
  const ago = Math.max(0, daysAgo(date))
  const out = {} as Conditions
  for (const k of KIND_ORDER) {
    const series = BASE[k]
    const idx = (((series.length - 1 - ago - r.shift) % series.length) + series.length) % series.length
    out[k] = series[idx]
  }
  return out
}

/** Today's items sorted with the most notable first. */
export function todayFeed(regionId: string) {
  const c = conditionsFor(regionId)
  return KIND_ORDER.map((k) => ({ kind: k, level: c[k] })).sort((a, b) => b.level - a.level)
}
