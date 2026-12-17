import { motion } from 'motion/react'
import { IconButton, Tooltip } from '@mui/material'
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded'
import StarRoundedIcon from '@mui/icons-material/StarRounded'
import StarBorderRoundedIcon from '@mui/icons-material/StarBorderRounded'
import type { ForecastResponse } from '@/features/forecast/types'
import type { Scene } from '@/features/forecast/scenes'
import { makeFavoriteId, useFavorites } from '@/features/favorites/FavoritesContext'
import { usePreferences } from '@/features/preferences/PreferencesContext'
import { useUnits } from '@/features/preferences/useUnits'
import { formatLongDate } from '@/features/forecast/utils/weather'
import { WeatherAnimation } from '@/features/forecast/components/WeatherAnimation'
import styles from './styles.module.css'

interface CurrentConditionsProps {
    forecast: ForecastResponse
    locationLabel: string
    scene: Scene
}

export function CurrentConditions({ forecast, locationLabel, scene }: CurrentConditionsProps) {
    const { current, location } = forecast
    const today = forecast.forecast.forecastday[0]?.day
    const region = [location.region, location.country].filter((part) => part && part !== locationLabel).join(', ')

    const { t, locale } = usePreferences()
    const { formatTemp, toTemp, tempUnit } = useUnits()
    const { isFavorite, toggleFavorite } = useFavorites()

    // Usa as coordenadas resolvidas pela API: funciona também para "auto:ip"
    const favoriteId = makeFavoriteId(location.lat, location.lon)
    const favorite = isFavorite(favoriteId)
    const favoriteLabel = t(favorite ? 'favorites.remove' : 'favorites.add', { city: locationLabel })

    return (
        <motion.section
            className={styles.hero}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            aria-label={t('current.label')}
        >
            <div className={styles.place}>
                <div className={styles.cityRow}>
                    <h1 className={styles.city}>
                        <PlaceRoundedIcon className={styles.pin} aria-hidden="true" />
                        {locationLabel}
                    </h1>
                    <Tooltip title={favoriteLabel}>
                        <IconButton
                            className={styles.favoriteButton}
                            onClick={() =>
                                toggleFavorite({
                                    id: favoriteId,
                                    query: `${location.lat},${location.lon}`,
                                    label: locationLabel,
                                    country: location.country,
                                })
                            }
                            aria-label={favoriteLabel}
                            aria-pressed={favorite}
                        >
                            {favorite ? <StarRoundedIcon className={styles.starActive} /> : <StarBorderRoundedIcon />}
                        </IconButton>
                    </Tooltip>
                </div>
                {region && <p className={styles.region}>{region}</p>}
                <p className={styles.date}>
                    {formatLongDate(location.localtime, locale)} · <time>{location.localtime.slice(11, 16)}</time>
                </p>
            </div>

            <div className={styles.main}>
                <div className={styles.temperature}>
                    <span className={styles.tempValue}>{Math.round(toTemp(current.temp_c))}</span>
                    <span className={styles.tempUnit}>{tempUnit}</span>
                </div>
                <WeatherAnimation
                    animation={scene.animation}
                    fallbackIcon={current.condition.icon}
                    label={current.condition.text}
                    size={150}
                />
            </div>

            <p className={styles.condition}>{current.condition.text}</p>

            <dl className={styles.summary}>
                {today && (
                    <>
                        <div>
                            <dt>{t('current.high')}</dt>
                            <dd>{formatTemp(today.maxtemp_c)}</dd>
                        </div>
                        <div>
                            <dt>{t('current.low')}</dt>
                            <dd>{formatTemp(today.mintemp_c)}</dd>
                        </div>
                    </>
                )}
                <div>
                    <dt>{t('current.feelsLike')}</dt>
                    <dd>{formatTemp(current.feelslike_c)}</dd>
                </div>
            </dl>
        </motion.section>
    )
}
