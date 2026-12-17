import api from '../../services/api'
import type { ForecastResponse } from '../../types/weather'

interface ForecastOptions {
    /** Quantidade de dias de previsão (o plano gratuito da WeatherAPI retorna até 3) */
    days?: number
    /** Inclui dados de qualidade do ar */
    airQuality?: boolean
    /** Inclui alertas meteorológicos */
    alerts?: boolean
    /** Idioma do texto das condições (ex.: "pt" -> "Chuva fraca") */
    lang?: string
}

export function useRequestForecast() {
    /**
     * @param local Cidade, "lat,lon", CEP dos EUA/Reino Unido/Canadá, IP ou "auto:ip"
     */
    const getForecast = async (
        local: string,
        { days = 1, airQuality = true, alerts = true, lang = 'en' }: ForecastOptions = {},
    ): Promise<ForecastResponse> => {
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

    return {
        getForecast,
    }
}
