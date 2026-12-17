import type { ForecastResponse } from '@/features/forecast/types'

/** Previsão mínima, só com os campos que o app lê, para os testes */
export function makeForecast(overrides: Partial<ForecastResponse['location']> = {}): ForecastResponse {
    return {
        location: {
            name: 'London',
            region: 'City of London, Greater London',
            country: 'United Kingdom',
            lat: 51.52,
            lon: -0.11,
            tz_id: 'Europe/London',
            localtime_epoch: 0,
            localtime: '2026-12-17 21:26',
            ...overrides,
        },
        current: {
            temp_c: 8.4,
            is_day: 0,
            condition: { text: 'Clear', icon: '//cdn/64x64/night/113.png', code: 1000 },
        },
        forecast: { forecastday: [] },
    } as unknown as ForecastResponse
}
