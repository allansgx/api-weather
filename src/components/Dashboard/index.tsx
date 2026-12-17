import { useEffect, useState } from 'react'
import { Box } from '@mui/material'
import { useRequestForecast } from '../../hooks/Request/useRequestForecast'
import { useRequestGeoLocation } from '../../hooks/Request/useRequestGeoLocation'
import { useLocationContext } from '../../contexts/LocationContext'
import type { ForecastResponse, HourForecast } from '../../types/weather'
import { CurrentWeatherCard } from '../CurrentWeatherCard'
import { TimeForecast } from '../TimeForecast'
import { DaysForecast } from '../DaysForecast'
import { LottieFile } from '../LottieFile'
import LocationSelect from '../LocationSelect'
import lottieCloud from '../../assets/lotties/cloud.json'
import styles from './styles.module.css'

const FORECAST_DAYS = 10

const mergeArrayHours = (hoursToday?: HourForecast[], hoursTomorrow?: HourForecast[]): HourForecast[] => {
    if (!hoursToday || !hoursTomorrow) {
        return []
    }

    return hoursToday.concat(hoursTomorrow)
}

export function Dashboard() {
    const { getForecast } = useRequestForecast()
    const { getGeoLocation } = useRequestGeoLocation()
    const [forecast, setForecast] = useState<ForecastResponse | null>(null)
    const { location, setLocation } = useLocationContext()

    // Na primeira carga, descobre a cidade a partir da posição do dispositivo.
    // A busca da previsão fica a cargo do efeito abaixo, que observa `location`.
    useEffect(() => {
        if (location || !('geolocation' in navigator)) {
            return
        }

        navigator.geolocation.getCurrentPosition((position) => {
            getGeoLocation(position.coords.latitude, position.coords.longitude)
                .then((data) => {
                    const city = data.features[0]?.properties.city

                    if (city) {
                        setLocation(city)
                    }
                })
                .catch((error: unknown) => console.error('Falha ao identificar a cidade:', error))
        })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        if (!location) {
            return
        }

        getForecast(location, { days: FORECAST_DAYS })
            .then(setForecast)
            .catch((error: unknown) => console.error('Falha ao buscar a previsão:', error))
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location])

    const forecastDays = forecast?.forecast.forecastday ?? []
    const today = forecastDays[0]

    return (
        <Box className={styles.container}>
            <Box className={styles.boxLottieCloud}>
                <LottieFile animationData={lottieCloud} height="100%" width="100%" />
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', flexDirection: 'column', marginTop: 2, fontSize: '25px', fontWeight: 700 }}>
                <LocationSelect />
            </Box>

            <CurrentWeatherCard
                condition={forecast?.current.condition.text ?? ''}
                currentTemp={forecast?.current.temp_c ?? 0}
                icon={forecast?.current.condition.icon ?? ''}
                max={today?.day.maxtemp_c ?? 0}
                min={today?.day.mintemp_c ?? 0}
            />

            <Box className={styles.boxCards}>
                <TimeForecast hours={mergeArrayHours(forecastDays[0]?.hour, forecastDays[1]?.hour)} />

                <DaysForecast days={forecastDays} />
            </Box>
        </Box>
    )
}
