// Funções puras de formatação e interpretação dos dados da WeatherAPI.
// Textos voltam como chaves de tradução (MessageKey); quem exibe chama t().
import type { MessageKey } from '@/features/preferences/i18n/messages'

/** A WeatherAPI envia ícones 64x64 sem protocolo; a mesma CDN também tem a versão 128x128. */
export function getIconUrl(icon: string, size: 64 | 128 = 64): string {
    const url = size === 128 ? icon.replace('/64x64/', '/128x128/') : icon
    return url.startsWith('//') ? `https:${url}` : url
}

/** "2026-12-17 21:26" -> minutos desde a meia-noite (1286) */
export function minutesFromLocalTime(localTime: string): number {
    const [hours = 0, minutes = 0] = localTime.slice(11, 16).split(':').map(Number)
    return hours * 60 + minutes
}

/** "06:12 AM" / "07:45 PM" -> minutos desde a meia-noite */
export function minutesFromClock(clock: string): number | null {
    const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(clock.trim())
    if (!match) return null

    const [, rawHours = '0', rawMinutes = '0', period = 'AM'] = match
    const hours = (Number(rawHours) % 12) + (period.toUpperCase() === 'PM' ? 12 : 0)

    return hours * 60 + Number(rawMinutes)
}

/** 1286 -> "21:26" */
export function formatMinutes(totalMinutes: number): string {
    const hours = Math.floor(totalMinutes / 60) % 24
    const minutes = Math.round(totalMinutes % 60)
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

/** 195 -> "3h 15m" (em português, "3h 15min") */
export function formatDuration(totalMinutes: number, locale: string): string {
    const minuteSuffix = locale.startsWith('pt') ? 'min' : 'm'
    const hours = Math.floor(totalMinutes / 60)
    const minutes = Math.round(totalMinutes % 60)
    if (hours === 0) return `${minutes}${minuteSuffix}`
    return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}${minuteSuffix}`
}

// As datas "yyyy-MM-dd" são lidas como meia-noite UTC e formatadas em UTC,
// assim o dia não muda conforme o fuso horário do usuário.
const utcDate = (date: string) => new Date(`${date.slice(0, 10)}T00:00:00Z`)

/** "2026-12-17 21:26" -> "Thursday, December 17" / "quinta-feira, 17 de dezembro" */
export function formatLongDate(localTime: string, locale: string): string {
    const formatted = new Intl.DateTimeFormat(locale, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        timeZone: 'UTC',
    }).format(utcDate(localTime))

    return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}

/** "2026-12-18" -> "Fri" / "Sex" */
export function formatWeekday(date: string, locale: string): string {
    const formatted = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' }).format(utcDate(date))
    const clean = formatted.replace('.', '')
    return clean.charAt(0).toUpperCase() + clean.slice(1)
}

/** Grau (0 = norte) -> índice de 0 a 15 na rosa dos ventos de 16 pontos */
export function windDirectionIndex(degree: number): number {
    return Math.round((((degree % 360) + 360) % 360) / 22.5) % 16
}

// ---------------------------------------------------------------------------
// Escalas qualitativas: sempre um rótulo em texto, nunca só a cor.
// ---------------------------------------------------------------------------

export interface Level {
    key: MessageKey
    /** Posição de 0 a 1 no medidor */
    position: number
}

export function getUvLevel(uv: number): Level {
    const position = Math.min(uv / 11, 1)
    if (uv < 3) return { key: 'uv.low', position }
    if (uv < 6) return { key: 'uv.moderate', position }
    if (uv < 8) return { key: 'uv.high', position }
    if (uv < 11) return { key: 'uv.veryHigh', position }
    return { key: 'uv.extreme', position }
}

/** Índice US EPA: 1 (bom) a 6 (perigoso) */
export function getAirQualityLevel(epaIndex: number): Level {
    const index = Math.min(Math.max(Math.round(epaIndex), 1), 6) as 1 | 2 | 3 | 4 | 5 | 6
    return { key: `aqi.${index}`, position: (index - 0.5) / 6 }
}

export function describeHumidity(humidity: number): MessageKey {
    if (humidity < 30) return 'humidity.dry'
    if (humidity <= 60) return 'humidity.comfortable'
    if (humidity <= 80) return 'humidity.humid'
    return 'humidity.veryHumid'
}

export function describeVisibility(km: number): MessageKey {
    if (km >= 10) return 'visibility.perfect'
    if (km >= 5) return 'visibility.good'
    if (km >= 2) return 'visibility.haze'
    return 'visibility.poor'
}

export function describePressure(mb: number): MessageKey {
    if (mb < 1009) return 'pressure.low'
    if (mb > 1022) return 'pressure.high'
    return 'pressure.normal'
}

export function describeFeelsLike(feelsLike: number, actual: number): MessageKey {
    const difference = Math.round(feelsLike - actual)
    if (difference >= 2) return 'feelsLike.warmer'
    if (difference <= -2) return 'feelsLike.cooler'
    return 'feelsLike.similar'
}

const MOON_PHASES = [
    'New Moon',
    'Waxing Crescent',
    'First Quarter',
    'Waxing Gibbous',
    'Full Moon',
    'Waning Gibbous',
    'Last Quarter',
    'Waning Crescent',
] as const

/** A API devolve a fase da lua só em inglês, ex.: "First Quarter" */
export function getMoonPhaseKey(phase: string): MessageKey | null {
    const match = MOON_PHASES.find((name) => name.toLowerCase() === phase.trim().toLowerCase())
    return match ? `moon.${match}` : null
}

// ---------------------------------------------------------------------------
// Cor por temperatura: escala divergente (frio -> neutro -> quente), sem arco-íris.
// Sempre calculada em °C, qualquer que seja a unidade exibida.
// ---------------------------------------------------------------------------

const TEMPERATURE_STOPS: Array<[celsius: number, rgb: [number, number, number]]> = [
    [-5, [76, 141, 235]],
    [10, [125, 185, 240]],
    [20, [226, 228, 222]],
    [28, [245, 178, 84]],
    [38, [232, 92, 64]],
]

export function getTemperatureColor(celsius: number): string {
    const first = TEMPERATURE_STOPS[0]!
    const last = TEMPERATURE_STOPS[TEMPERATURE_STOPS.length - 1]!

    if (celsius <= first[0]) return `rgb(${first[1].join(',')})`
    if (celsius >= last[0]) return `rgb(${last[1].join(',')})`

    for (let i = 1; i < TEMPERATURE_STOPS.length; i++) {
        const [upperTemp, upperRgb] = TEMPERATURE_STOPS[i]!
        const [lowerTemp, lowerRgb] = TEMPERATURE_STOPS[i - 1]!

        if (celsius <= upperTemp) {
            const t = (celsius - lowerTemp) / (upperTemp - lowerTemp)
            const rgb = lowerRgb.map((channel, c) => Math.round(channel + (upperRgb[c]! - channel) * t))
            return `rgb(${rgb.join(',')})`
        }
    }

    return `rgb(${last[1].join(',')})`
}
