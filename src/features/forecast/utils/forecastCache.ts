import type { ForecastResponse } from '@/features/forecast/types'

// Última previsão carregada, para o app ter o que mostrar sem conexão.
// O service worker também guarda respostas da API, mas só acerta se a URL for
// idêntica; a posição do GPS muda um pouco a cada leitura e erraria o cache.
const STORAGE_KEY = 'weather:last-forecast'

export function saveLastForecast(forecast: ForecastResponse): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(forecast))
    } catch {
        // Cota cheia ou armazenamento indisponível: o app funciona sem essa cópia
    }
}

function looksLikeForecast(value: unknown): value is ForecastResponse {
    if (typeof value !== 'object' || value === null) return false
    const data = value as Partial<ForecastResponse>
    return (
        typeof data.location?.name === 'string' &&
        typeof data.current?.temp_c === 'number' &&
        Array.isArray(data.forecast?.forecastday)
    )
}

export function loadLastForecast(): ForecastResponse | null {
    try {
        const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
        return looksLikeForecast(saved) ? saved : null
    } catch {
        return null
    }
}
