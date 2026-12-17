import AirRoundedIcon from '@mui/icons-material/AirRounded'
import WbSunnyRoundedIcon from '@mui/icons-material/WbSunnyRounded'
import WbTwilightRoundedIcon from '@mui/icons-material/WbTwilightRounded'
import NavigationRoundedIcon from '@mui/icons-material/NavigationRounded'
import ThermostatRoundedIcon from '@mui/icons-material/ThermostatRounded'
import WaterDropRoundedIcon from '@mui/icons-material/WaterDropRounded'
import UmbrellaRoundedIcon from '@mui/icons-material/UmbrellaRounded'
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded'
import SpeedRoundedIcon from '@mui/icons-material/SpeedRounded'
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded'
import type { ForecastResponse } from '@/features/forecast/types'
import { usePreferences } from '@/features/preferences/PreferencesContext'
import { useUnits } from '@/features/preferences/useUnits'
import { COMPASS_LETTERS, WIND_DIRECTIONS } from '@/features/preferences/i18n/messages'
import {
    describeFeelsLike,
    describeHumidity,
    describePressure,
    describeVisibility,
    formatDuration,
    formatMinutes,
    getAirQualityLevel,
    getMoonPhaseKey,
    getUvLevel,
    minutesFromClock,
    minutesFromLocalTime,
    windDirectionIndex,
} from '@/features/forecast/utils/weather'
import { DetailTile } from './DetailTile'
import { AIR_QUALITY_GRADIENT, Compass, FillBar, Meter, MoonPhase, SunArc, UV_GRADIENT } from './visuals'
import styles from './styles.module.css'

interface WeatherDetailsProps {
    forecast: ForecastResponse
    /** Ordem de entrada do primeiro card na animação */
    order?: number
}

export function WeatherDetails({ forecast, order = 0 }: WeatherDetailsProps) {
    const { current, location } = forecast
    const [today, tomorrow] = forecast.forecast.forecastday
    const { t, language } = usePreferences()
    const units = useUnits()

    const uv = getUvLevel(current.uv)
    const windDirection = WIND_DIRECTIONS[language][windDirectionIndex(current.wind_degree)] ?? current.wind_dir
    const moonPhaseKey = today ? getMoonPhaseKey(today.astro.moon_phase) : null

    return (
        <div className={styles.grid}>
            <AirQualityTile forecast={forecast} order={order} />
            <SunTile
                nowMinutes={minutesFromLocalTime(location.localtime)}
                sunrise={today?.astro.sunrise}
                sunset={today?.astro.sunset}
                tomorrowSunrise={tomorrow?.astro.sunrise}
                order={order + 1}
            />

            <DetailTile
                title={t('details.uv')}
                icon={<WbSunnyRoundedIcon />}
                value={units.formatNumber(current.uv)}
                description={t(uv.key)}
                order={order + 2}
            >
                <Meter
                    position={uv.position}
                    gradient={UV_GRADIENT}
                    label={t('details.uv.label', { value: units.formatNumber(current.uv), level: t(uv.key) })}
                />
            </DetailTile>

            <DetailTile
                title={t('details.wind')}
                icon={<NavigationRoundedIcon />}
                value={units.formatSpeed(current.wind_kph)}
                unit={units.speedUnit}
                description={t('details.wind.description', {
                    direction: windDirection,
                    gust: units.formatSpeed(current.gust_kph),
                    unit: units.speedUnit,
                })}
                order={order + 3}
            >
                <Compass degree={current.wind_degree} letters={COMPASS_LETTERS[language]} />
            </DetailTile>

            <DetailTile
                title={t('details.feelsLike')}
                icon={<ThermostatRoundedIcon />}
                value={units.formatTemp(current.feelslike_c)}
                description={t(describeFeelsLike(current.feelslike_c, current.temp_c))}
                order={order + 4}
            />

            <DetailTile
                title={t('details.humidity')}
                icon={<WaterDropRoundedIcon />}
                value={current.humidity}
                unit="%"
                description={t(describeHumidity(current.humidity))}
                order={order + 5}
            >
                <FillBar percent={current.humidity} label={t('details.humidity.label', { value: current.humidity })} />
            </DetailTile>

            <DetailTile
                title={t('details.precipitation')}
                icon={<UmbrellaRoundedIcon />}
                value={units.formatPrecipitation(today?.day.totalprecip_mm ?? 0)}
                unit={units.precipitationUnit}
                description={
                    today
                        ? t('details.precipitation.description', { chance: today.day.daily_chance_of_rain })
                        : t('details.precipitation.none')
                }
                order={order + 6}
            />

            <DetailTile
                title={t('details.visibility')}
                icon={<VisibilityRoundedIcon />}
                value={units.formatDistance(current.vis_km)}
                unit={units.distanceUnit}
                description={t(describeVisibility(current.vis_km))}
                order={order + 7}
            />

            <DetailTile
                title={t('details.pressure')}
                icon={<SpeedRoundedIcon />}
                value={units.formatPressure(current.pressure_mb)}
                unit={units.pressureUnit}
                description={t(describePressure(current.pressure_mb))}
                order={order + 8}
            />

            {today && (
                <DetailTile
                    title={t('details.moon')}
                    icon={<DarkModeRoundedIcon />}
                    value={`${today.astro.moon_illumination}%`}
                    description={moonPhaseKey ? t(moonPhaseKey) : today.astro.moon_phase}
                    order={order + 9}
                >
                    <MoonPhase illumination={today.astro.moon_illumination} phase={today.astro.moon_phase} />
                </DetailTile>
            )}
        </div>
    )
}

// ---------------------------------------------------------------------------

function AirQualityTile({ forecast, order }: { forecast: ForecastResponse; order: number }) {
    const { t } = usePreferences()
    const { formatNumber } = useUnits()
    const airQuality = forecast.current.air_quality

    if (!airQuality) {
        return (
            <DetailTile
                title={t('details.airQuality')}
                icon={<AirRoundedIcon />}
                value="—"
                description={t('details.airQuality.unavailable')}
                wide
                order={order}
            />
        )
    }

    const level = getAirQualityLevel(airQuality['us-epa-index'])

    return (
        <DetailTile
            title={t('details.airQuality')}
            icon={<AirRoundedIcon />}
            value={t(level.key)}
            description={t('details.airQuality.index', { index: airQuality['us-epa-index'] })}
            wide
            order={order}
        >
            <Meter
                position={level.position}
                gradient={AIR_QUALITY_GRADIENT}
                label={t('details.airQuality.label', { level: t(level.key) })}
            />
            <dl className={styles.pollutants}>
                <div>
                    <dt>PM2.5</dt>
                    <dd>{formatNumber(airQuality.pm2_5, 1)}</dd>
                </div>
                <div>
                    <dt>PM10</dt>
                    <dd>{formatNumber(airQuality.pm10, 1)}</dd>
                </div>
                <div>
                    <dt>O₃</dt>
                    <dd>{formatNumber(airQuality.o3)}</dd>
                </div>
                <div>
                    <dt>NO₂</dt>
                    <dd>{formatNumber(airQuality.no2, 1)}</dd>
                </div>
            </dl>
            <p className={styles.footnote}>{t('details.airQuality.units')}</p>
        </DetailTile>
    )
}

interface SunTileProps {
    nowMinutes: number
    sunrise?: string
    sunset?: string
    tomorrowSunrise?: string
    order: number
}

function SunTile({ nowMinutes, sunrise, sunset, tomorrowSunrise, order }: SunTileProps) {
    const { t, locale } = usePreferences()
    const sunriseMinutes = sunrise ? minutesFromClock(sunrise) : null
    const sunsetMinutes = sunset ? minutesFromClock(sunset) : null

    if (sunriseMinutes === null || sunsetMinutes === null) {
        return (
            <DetailTile
                title={t('details.sun.title')}
                icon={<WbTwilightRoundedIcon />}
                value="—"
                description={t('details.sun.none')}
                wide
                order={order}
            />
        )
    }

    const progress = (nowMinutes - sunriseMinutes) / (sunsetMinutes - sunriseMinutes)
    const tomorrowSunriseMinutes = tomorrowSunrise ? minutesFromClock(tomorrowSunrise) : null
    const duration = (minutes: number) => formatDuration(minutes, locale)
    const isDaytime = nowMinutes >= sunriseMinutes && nowMinutes < sunsetMinutes

    let value: string
    let description: string

    if (nowMinutes < sunriseMinutes) {
        value = formatMinutes(sunriseMinutes)
        description = t('details.sun.sunriseIn', { duration: duration(sunriseMinutes - nowMinutes) })
    } else if (isDaytime) {
        value = formatMinutes(sunsetMinutes)
        description = t('details.sun.sunsetIn', { duration: duration(sunsetMinutes - nowMinutes) })
    } else {
        const next = tomorrowSunriseMinutes ?? sunriseMinutes
        value = formatMinutes(next)
        description = t('details.sun.sunriseTomorrow', { duration: duration(24 * 60 - nowMinutes + next) })
    }

    return (
        <DetailTile
            title={t(isDaytime ? 'details.sunset' : 'details.sunrise')}
            icon={<WbTwilightRoundedIcon />}
            value={value}
            description={description}
            wide
            order={order}
        >
            <SunArc progress={progress} />
            <div className={styles.sunTimes}>
                <span>
                    <small>{t('details.sunrise')}</small> {formatMinutes(sunriseMinutes)}
                </span>
                <span>
                    <small>{t('details.daylight')}</small> {duration(sunsetMinutes - sunriseMinutes)}
                </span>
                <span>
                    <small>{t('details.sunset')}</small> {formatMinutes(sunsetMinutes)}
                </span>
            </div>
        </DetailTile>
    )
}
