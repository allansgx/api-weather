import { useEffect, useState } from 'react'
import { useRequestForecast } from '../../hooks/Request/useRequestForecast'
import { useGeolocate } from '../../hooks/useGeolocate'
import { useLocationContext } from '../../contexts/LocationContext'
import type { ForecastResponse } from '../../types/weather'
import { DEFAULT_SCENE, getScene } from '../../theme/scenes'
import { getErrorMessage } from '../../utils/getErrorMessage'
import { WeatherBackground } from '../WeatherBackground'
import { Header } from '../Header'
import { AlertBanner } from '../AlertBanner'
import { CurrentConditions } from '../CurrentConditions'
import { HourlyForecast } from '../HourlyForecast'
import { DailyForecast } from '../DailyForecast'
import { WeatherDetails } from '../WeatherDetails'
import { ErrorState } from '../ErrorState'
import { ForecastSkeleton } from '../ForecastSkeleton'
import styles from './styles.module.css'

const FORECAST_DAYS = 10

type Status = 'idle' | 'loading' | 'success' | 'error'

export function Dashboard() {
    const { getForecast } = useRequestForecast()
    const { location } = useLocationContext()
    const { locate, isLocating } = useGeolocate()

    const [forecast, setForecast] = useState<ForecastResponse | null>(null)
    const [status, setStatus] = useState<Status>('idle')
    const [errorMessage, setErrorMessage] = useState('')
    const [retryCount, setRetryCount] = useState(0)

    // Na primeira carga, usa a posição do dispositivo (ou a localização pelo IP)
    useEffect(() => {
        if (!location) locate()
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

    const scene = forecast ? getScene(forecast.current.condition.code, forecast.current.is_day === 1) : DEFAULT_SCENE
    const locationLabel = location?.label ?? forecast?.location.name ?? 'Locating…'

    const renderContent = () => {
        if (status === 'error') {
            return <ErrorState message={errorMessage} onRetry={() => setRetryCount((count) => count + 1)} />
        }

        if (!forecast) {
            return <ForecastSkeleton />
        }

        const forecastDays = forecast.forecast.forecastday
        const alerts = forecast.alerts?.alert ?? []

        return (
            // A `key` reinicia as animações de entrada quando a cidade muda
            <div key={forecast.location.localtime_epoch + forecast.location.name} className={styles.content}>
                {alerts.length > 0 && <AlertBanner alerts={alerts} />}

                <main
                    className={styles.layout}
                    style={{ opacity: status === 'loading' ? 0.55 : 1 }}
                    aria-busy={status === 'loading'}
                >
                    <div className={styles.sidebar}>
                        <CurrentConditions forecast={forecast} locationLabel={locationLabel} scene={scene} />
                        <DailyForecast
                            days={forecastDays}
                            today={forecast.location.localtime.slice(0, 10)}
                            currentTemp={forecast.current.temp_c}
                            order={2}
                        />
                    </div>

                    <div className={styles.mainColumn}>
                        <HourlyForecast hours={forecastDays.flatMap((day) => day.hour)} order={1} />
                        <WeatherDetails forecast={forecast} order={3} />
                    </div>
                </main>
            </div>
        )
    }

    return (
        <>
            <WeatherBackground scene={scene} />

            <div className={styles.page}>
                <Header onLocate={locate} isLocating={isLocating} />
                {renderContent()}

                <footer className={styles.footer}>
                    Weather data by{' '}
                    <a href="https://www.weatherapi.com/" target="_blank" rel="noreferrer">
                        WeatherAPI.com
                    </a>{' '}
                    · Geocoding by{' '}
                    <a href="https://www.geoapify.com/" target="_blank" rel="noreferrer">
                        Geoapify
                    </a>
                </footer>
            </div>
        </>
    )
}
