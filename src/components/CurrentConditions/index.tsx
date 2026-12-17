import { motion } from 'motion/react'
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded'
import type { ForecastResponse } from '../../types/weather'
import type { Scene } from '../../theme/scenes'
import { formatLongDate, formatTemp } from '../../utils/weather'
import { WeatherAnimation } from '../WeatherAnimation'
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

    return (
        <motion.section
            className={styles.hero}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Current conditions"
        >
            <div className={styles.place}>
                <h1 className={styles.city}>
                    <PlaceRoundedIcon className={styles.pin} aria-hidden="true" />
                    {locationLabel}
                </h1>
                {region && <p className={styles.region}>{region}</p>}
                <p className={styles.date}>
                    {formatLongDate(location.localtime)} · <time>{location.localtime.slice(11, 16)}</time>
                </p>
            </div>

            <div className={styles.main}>
                <div className={styles.temperature}>
                    <span className={styles.tempValue}>{Math.round(current.temp_c)}</span>
                    <span className={styles.tempUnit}>°C</span>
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
                            <dt>High</dt>
                            <dd>{formatTemp(today.maxtemp_c)}</dd>
                        </div>
                        <div>
                            <dt>Low</dt>
                            <dd>{formatTemp(today.mintemp_c)}</dd>
                        </div>
                    </>
                )}
                <div>
                    <dt>Feels like</dt>
                    <dd>{formatTemp(current.feelslike_c)}</dd>
                </div>
            </dl>
        </motion.section>
    )
}
