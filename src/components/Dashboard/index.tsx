import { useEffect, useState } from 'react'
import { Box } from '@mui/material'
import { useRequestForecast } from '../../hooks/Request/useRequestForecast'
import { useRequestGeoLocation } from '../../hooks/Request/useRequestGeoLocation'
import { useLocationContext } from '../../contexts/LocationContext'
import type { ForecastResponse } from '../../types/weather'
import { getErrorMessage } from '../../utils/getErrorMessage'
import { CurrentWeatherCard } from '../CurrentWeatherCard'
import { TimeForecast } from '../TimeForecast'
import { DaysForecast } from '../DaysForecast'
import { LottieFile } from '../LottieFile'
import { ErrorState } from '../ErrorState'
import { ForecastSkeleton } from '../ForecastSkeleton'
import LocationSelect from '../LocationSelect'
import lottieCloud from '../../assets/lotties/cloud.json'
import styles from './styles.module.css'

const FORECAST_DAYS = 10

/** Localização aproximada pelo IP, usada quando o navegador não informa a posição */
const IP_LOCATION_QUERY = 'auto:ip'

type Status = 'idle' | 'loading' | 'success' | 'error'

export function Dashboard() {
    const { getForecast } = useRequestForecast()
    const { getGeoLocation } = useRequestGeoLocation()
    const { location, setLocation } = useLocationContext()

    const [forecast, setForecast] = useState<ForecastResponse | null>(null)
    const [status, setStatus] = useState<Status>('idle')
    const [errorMessage, setErrorMessage] = useState('')
    const [retryCount, setRetryCount] = useState(0)

    // Na primeira carga, descobre a posição do dispositivo. Se o usuário negar a
    // permissão (ou o navegador não suportar), usa a localização aproximada pelo IP.
    useEffect(() => {
        if (location) {
            return
        }

        let cancelled = false

        const fallbackToIpLocation = () => {
            if (!cancelled) setLocation({ query: IP_LOCATION_QUERY })
        }

        if (!('geolocation' in navigator)) {
            fallbackToIpLocation()
            return
        }

        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                const query = `${coords.latitude},${coords.longitude}`

                getGeoLocation(coords.latitude, coords.longitude)
                    .then((data) => {
                        if (!cancelled) setLocation({ query, label: data.features[0]?.properties.city })
                    })
                    .catch((error: unknown) => {
                        console.error('Falha ao identificar a cidade:', error)
                        if (!cancelled) setLocation({ query })
                    })
            },
            fallbackToIpLocation,
            { timeout: 10_000, maximumAge: 10 * 60 * 1000 },
        )

        return () => {
            cancelled = true
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        if (!location) {
            return
        }

        // Ignora respostas antigas se o usuário trocar de cidade antes delas chegarem
        let ignore = false
        setStatus('loading')

        getForecast(location.query, { days: FORECAST_DAYS })
            .then((data) => {
                if (ignore) return
                setForecast(data)
                setStatus('success')
            })
            .catch((error: unknown) => {
                if (ignore) return
                console.error('Falha ao buscar a previsão:', error)
                setErrorMessage(getErrorMessage(error))
                setStatus('error')
            })

        return () => {
            ignore = true
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location, retryCount])

    const locationLabel = location?.label ?? forecast?.location.name ?? 'Locating…'

    const renderContent = () => {
        if (status === 'error') {
            return <ErrorState message={errorMessage} onRetry={() => setRetryCount((count) => count + 1)} />
        }

        if (!forecast) {
            return <ForecastSkeleton />
        }

        const forecastDays = forecast.forecast.forecastday
        const today = forecastDays[0]

        return (
            <Box className={styles.content} sx={{ opacity: status === 'loading' ? 0.5 : 1 }} aria-busy={status === 'loading'}>
                <CurrentWeatherCard
                    condition={forecast.current.condition.text}
                    currentTemp={forecast.current.temp_c}
                    icon={forecast.current.condition.icon}
                    max={today?.day.maxtemp_c ?? forecast.current.temp_c}
                    min={today?.day.mintemp_c ?? forecast.current.temp_c}
                />

                <Box className={styles.boxCards}>
                    <TimeForecast hours={forecastDays.flatMap((day) => day.hour)} />

                    <DaysForecast days={forecastDays} today={forecast.location.localtime.slice(0, 10)} />
                </Box>
            </Box>
        )
    }

    return (
        <Box className={styles.container}>
            <Box className={styles.boxLottieCloud}>
                <LottieFile animationData={lottieCloud} height="100%" width="100%" />
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', flexDirection: 'column', marginTop: 2, fontSize: '25px', fontWeight: 700 }}>
                <LocationSelect label={locationLabel} />
            </Box>

            {renderContent()}
        </Box>
    )
}
