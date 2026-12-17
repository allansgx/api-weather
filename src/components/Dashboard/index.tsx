import { lazy, Suspense, useEffect, useState } from 'react'
import CloudOffRoundedIcon from '@mui/icons-material/CloudOffRounded'
import { useRequestForecast } from '../../hooks/Request/useRequestForecast'
import { useGeolocate } from '../../hooks/useGeolocate'
import { useOnlineStatus } from '../../hooks/useOnlineStatus'
import { useLocationContext } from '../../contexts/LocationContext'
import { usePreferences } from '../../contexts/PreferencesContext'
import type { ForecastResponse } from '../../types/weather'
import { DEFAULT_SCENE, getScene } from '../../theme/scenes'
import { getErrorMessage } from '../../utils/getErrorMessage'
import { loadLastForecast, saveLastForecast } from '../../utils/forecastCache'
import { WeatherBackground } from '../WeatherBackground'
import { Header } from '../Header'
import { FavoritesBar } from '../FavoritesBar'
import { AlertBanner } from '../AlertBanner'
import { CurrentConditions } from '../CurrentConditions'
import { HourlyForecast } from '../HourlyForecast'
import { DailyForecast } from '../DailyForecast'
import { WeatherDetails } from '../WeatherDetails'
import { ErrorState } from '../ErrorState'
import { ForecastSkeleton } from '../ForecastSkeleton'
import styles from './styles.module.css'

// O mapa (Leaflet) é a parte mais pesada da página: só é baixado quando a previsão aparece
const RadarMap = lazy(() => import('../RadarMap'))

const FORECAST_DAYS = 10

type Status = 'idle' | 'loading' | 'success' | 'error'

export function Dashboard() {
    const { getForecast } = useRequestForecast()
    const { location } = useLocationContext()
    const { locate, isLocating } = useGeolocate()
    const { language, t } = usePreferences()
    const isOnline = useOnlineStatus()

    const [forecast, setForecast] = useState<ForecastResponse | null>(null)
    const [status, setStatus] = useState<Status>('idle')
    const [error, setError] = useState<ReturnType<typeof getErrorMessage>>({ key: 'error.generic' })
    const [retryCount, setRetryCount] = useState(0)
    /** A previsão exibida é a última salva, porque a rede falhou */
    const [isStale, setIsStale] = useState(false)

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

        getForecast(location.query, { days: FORECAST_DAYS, lang: language })
            .then((data) => {
                if (ignore) return
                setForecast(data)
                setIsStale(false)
                setStatus('success')
                saveLastForecast(data)
            })
            .catch((requestError: unknown) => {
                if (ignore) return
                console.error('Falha ao buscar a previsão:', requestError)
                const errorMessage = getErrorMessage(requestError)

                // Sem conexão: mostra a última previsão salva em vez da tela de erro
                const lastForecast = 'key' in errorMessage && errorMessage.key === 'error.network' ? loadLastForecast() : null
                if (lastForecast) {
                    setForecast(lastForecast)
                    setIsStale(true)
                    setStatus('success')
                    return
                }

                setError(errorMessage)
                setStatus('error')
            })

        return () => {
            ignore = true
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location, retryCount, language])

    const scene = forecast ? getScene(forecast.current.condition.code, forecast.current.is_day === 1) : DEFAULT_SCENE
    const locationLabel = location?.label ?? forecast?.location.name ?? t('app.locating')

    const renderContent = () => {
        if (status === 'error') {
            return (
                <ErrorState
                    message={'message' in error ? error.message : t(error.key)}
                    onRetry={() => setRetryCount((count) => count + 1)}
                />
            )
        }

        if (!forecast) {
            return <ForecastSkeleton />
        }

        const forecastDays = forecast.forecast.forecastday
        const alerts = forecast.alerts?.alert ?? []

        return (
            // A `key` reinicia as animações de entrada quando a cidade muda
            <div key={`${forecast.location.lat},${forecast.location.lon}`} className={styles.content}>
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

                <Suspense fallback={<div className={`glass ${styles.radarPlaceholder}`}>{t('radar.loading')}</div>}>
                    <RadarMap
                        lat={forecast.location.lat}
                        lon={forecast.location.lon}
                        timeZone={forecast.location.tz_id}
                        order={13}
                    />
                </Suspense>
            </div>
        )
    }

    return (
        <>
            <WeatherBackground scene={scene} />

            <div className={styles.page}>
                <Header onLocate={locate} isLocating={isLocating} />

                {(!isOnline || isStale) && (
                    <p className={`glass ${styles.offline}`} role="status">
                        <CloudOffRoundedIcon aria-hidden="true" />
                        {t('app.offline')}
                    </p>
                )}

                <FavoritesBar forecast={forecast} />

                {renderContent()}

                <footer className={styles.footer}>
                    {t('app.footer.weather')}{' '}
                    <a href="https://www.weatherapi.com/" target="_blank" rel="noreferrer">
                        WeatherAPI.com
                    </a>{' '}
                    · {t('app.footer.geocoding')}{' '}
                    <a href="https://www.geoapify.com/" target="_blank" rel="noreferrer">
                        Geoapify
                    </a>{' '}
                    · {t('app.footer.radar')}{' '}
                    <a href="https://www.rainviewer.com/" target="_blank" rel="noreferrer">
                        RainViewer
                    </a>
                </footer>
            </div>
        </>
    )
}
