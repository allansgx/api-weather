import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query'
import api from '@/lib/api'
import type { ForecastResponse } from '@/features/forecast/types'
import { saveLastForecast } from '@/features/forecast/utils/forecastCache'

/** Quantidade de dias pedida; o plano gratuito da WeatherAPI devolve menos que isso */
export const FORECAST_DAYS = 10

interface ForecastOptions {
    /** Quantidade de dias de previsão */
    days?: number
    /** Inclui dados de qualidade do ar */
    airQuality?: boolean
    /** Inclui alertas meteorológicos */
    alerts?: boolean
    /** Idioma do texto das condições (ex.: "pt" -> "Chuva fraca") */
    lang?: string
}

/**
 * @param local Cidade, "lat,lon", CEP dos EUA/Reino Unido/Canadá, IP ou "auto:ip"
 */
export async function fetchForecast(
    local: string,
    { days = 1, airQuality = true, alerts = true, lang = 'en' }: ForecastOptions = {},
): Promise<ForecastResponse> {
    const response = await api.get<ForecastResponse>('/forecast.json', {
        params: {
            q: local,
            days,
            aqi: airQuality ? 'yes' : 'no',
            alerts: alerts ? 'yes' : 'no',
            lang,
        },
    })

    return response.data
}

export const forecastQuery = (local: string, lang: string) =>
    queryOptions({
        queryKey: ['forecast', local, lang],
        queryFn: async () => {
            const data = await fetchForecast(local, { days: FORECAST_DAYS, lang })
            // Guarda a última previsão para exibir se a rede cair
            saveLastForecast(data)
            return data
        },
    })

/** Previsão da localização atual. Enquanto troca de cidade, mantém a anterior na tela. */
export function useForecast(local: string | undefined, lang: string) {
    return useQuery({
        ...forecastQuery(local ?? '', lang),
        enabled: Boolean(local),
        placeholderData: keepPreviousData,
    })
}
