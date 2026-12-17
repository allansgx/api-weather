import { useEffect } from 'react'
import CloudOffRoundedIcon from '@mui/icons-material/CloudOffRounded'
import { useForecast } from '@/features/forecast/api/forecast'
import { useGeolocate } from '@/features/location/useGeolocate'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { useLocationContext } from '@/features/location/LocationContext'
import { usePreferences } from '@/features/preferences/PreferencesContext'
import { DEFAULT_SCENE, getScene } from '@/features/forecast/scenes'
import { getErrorMessage } from '@/lib/getErrorMessage'
import { loadLastForecast } from '@/features/forecast/utils/forecastCache'
import { WeatherBackground } from '@/components/layout/WeatherBackground'
import { Header } from '@/components/layout/Header'
import { FavoritesBar } from '@/features/favorites/components/FavoritesBar'
import { AlertBanner } from '@/features/forecast/components/AlertBanner'
import { CurrentConditions } from '@/features/forecast/components/CurrentConditions'
import { HourlyForecast } from '@/features/forecast/components/HourlyForecast'
import { DailyForecast } from '@/features/forecast/components/DailyForecast'
import { WeatherDetails } from '@/features/forecast/components/WeatherDetails'
import { ErrorState } from '@/components/ui/ErrorState'
import { LazyRadarMap } from '@/features/radar/components/LazyRadarMap'
import { ForecastSkeleton } from '@/features/forecast/components/ForecastSkeleton'
import styles from './styles.module.css'

export function Dashboard() {
    const { location } = useLocationContext()
    const { locate, isLocating } = useGeolocate()
    const { language, t } = usePreferences()
    const isOnline = useOnlineStatus()

    const { data, error: requestError, isError, isFetching, refetch } = useForecast(location?.query, language)

    // Na primeira carga, usa a posição do dispositivo (ou a localização pelo IP)
    useEffect(() => {
        if (!location) locate()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const errorMessage = isError ? getErrorMessage(requestError) : null

    // Sem conexão: mostra a última previsão salva em vez da tela de erro
    const hasNetworkError = errorMessage !== null && 'key' in errorMessage && errorMessage.key === 'error.network'
    const lastForecast = hasNetworkError && !data ? loadLastForecast() : null
    const forecast = data ?? lastForecast
    const isStale = lastForecast !== null
    const status = isFetching ? 'loading' : 'idle'

    const scene = forecast ? getScene(forecast.current.condition.code, forecast.current.is_day === 1) : DEFAULT_SCENE
    const locationLabel = location?.label ?? forecast?.location.name ?? t('app.locating')

    const renderContent = () => {
        if (errorMessage && !forecast) {
            return (
                <ErrorState
                    message={'message' in errorMessage ? errorMessage.message : t(errorMessage.key)}
                    onRetry={() => void refetch()}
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

                <LazyRadarMap
                    lat={forecast.location.lat}
                    lon={forecast.location.lon}
                    timeZone={forecast.location.tz_id}
                    order={13}
                />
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
