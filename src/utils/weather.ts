// Funções puras de formatação e interpretação dos dados da WeatherAPI.

/** 26.7 -> "27°" */
export function formatTemp(celsius: number): string {
    return `${Math.round(celsius)}°`
}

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

/** 195 -> "3h 15m" */
export function formatDuration(totalMinutes: number): string {
    const hours = Math.floor(totalMinutes / 60)
    const minutes = Math.round(totalMinutes % 60)
    if (hours === 0) return `${minutes}m`
    return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`
}

const longDateFormatter = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
})

const weekdayFormatter = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' })

/** "2026-12-17 21:26" -> "Thursday, December 17" (datas lidas em UTC para não depender do fuso do usuário) */
export function formatLongDate(localTime: string): string {
    return longDateFormatter.format(new Date(`${localTime.slice(0, 10)}T00:00:00Z`))
}

/** "2026-12-18" -> "Fri" */
export function formatWeekday(date: string): string {
    return weekdayFormatter.format(new Date(`${date}T00:00:00Z`))
}

// ---------------------------------------------------------------------------
// Escalas qualitativas: sempre um rótulo em texto, nunca só a cor.
// ---------------------------------------------------------------------------

export interface Level {
    label: string
    /** Posição de 0 a 1 no medidor */
    position: number
}

export function getUvLevel(uv: number): Level {
    const position = Math.min(uv / 11, 1)
    if (uv < 3) return { label: 'Low', position }
    if (uv < 6) return { label: 'Moderate', position }
    if (uv < 8) return { label: 'High', position }
    if (uv < 11) return { label: 'Very high', position }
    return { label: 'Extreme', position }
}

const EPA_LABELS = ['Good', 'Moderate', 'Unhealthy for sensitive groups', 'Unhealthy', 'Very unhealthy', 'Hazardous']

/** Índice US EPA: 1 (bom) a 6 (perigoso) */
export function getAirQualityLevel(epaIndex: number): Level {
    const index = Math.min(Math.max(Math.round(epaIndex), 1), 6)
    return { label: EPA_LABELS[index - 1] ?? 'Unknown', position: (index - 0.5) / 6 }
}

export function describeHumidity(humidity: number): string {
    if (humidity < 30) return 'Dry air'
    if (humidity <= 60) return 'Comfortable'
    if (humidity <= 80) return 'Humid'
    return 'Very humid'
}

export function describeVisibility(km: number): string {
    if (km >= 10) return 'Perfectly clear view'
    if (km >= 5) return 'Good visibility'
    if (km >= 2) return 'Haze is reducing visibility'
    return 'Poor visibility, fog or heavy rain'
}

export function describePressure(mb: number): string {
    if (mb < 1009) return 'Low pressure, unsettled weather'
    if (mb > 1022) return 'High pressure, stable weather'
    return 'Normal pressure'
}

export function describeFeelsLike(feelsLike: number, actual: number): string {
    const difference = Math.round(feelsLike - actual)
    if (difference >= 2) return 'Humidity makes it feel warmer'
    if (difference <= -2) return 'Wind makes it feel cooler'
    return 'Similar to the actual temperature'
}

// ---------------------------------------------------------------------------
// Cor por temperatura: escala divergente (frio -> neutro -> quente), sem arco-íris.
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
