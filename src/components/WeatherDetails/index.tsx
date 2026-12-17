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
import type { ForecastResponse } from '../../types/weather'
import {
    describeFeelsLike,
    describeHumidity,
    describePressure,
    describeVisibility,
    formatDuration,
    formatMinutes,
    formatTemp,
    getAirQualityLevel,
    getUvLevel,
    minutesFromClock,
    minutesFromLocalTime,
} from '../../utils/weather'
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
                title="UV index"
                icon={<WbSunnyRoundedIcon />}
                value={Math.round(current.uv)}
                description={getUvLevel(current.uv).label}
                order={order + 2}
            >
                <Meter
                    position={getUvLevel(current.uv).position}
                    gradient={UV_GRADIENT}
                    label={`UV index ${Math.round(current.uv)}, ${getUvLevel(current.uv).label}`}
                />
            </DetailTile>

            <DetailTile
                title="Wind"
                icon={<NavigationRoundedIcon />}
                value={Math.round(current.wind_kph)}
                unit="km/h"
                description={`From ${current.wind_dir} · gusts ${Math.round(current.gust_kph)} km/h`}
                order={order + 3}
            >
                <Compass degree={current.wind_degree} />
            </DetailTile>

            <DetailTile
                title="Feels like"
                icon={<ThermostatRoundedIcon />}
                value={formatTemp(current.feelslike_c)}
                description={describeFeelsLike(current.feelslike_c, current.temp_c)}
                order={order + 4}
            />

            <DetailTile
                title="Humidity"
                icon={<WaterDropRoundedIcon />}
                value={current.humidity}
                unit="%"
                description={describeHumidity(current.humidity)}
                order={order + 5}
            >
                <FillBar percent={current.humidity} label={`Humidity ${current.humidity}%`} />
            </DetailTile>

            <DetailTile
                title="Precipitation"
                icon={<UmbrellaRoundedIcon />}
                value={today ? today.day.totalprecip_mm.toFixed(1) : '0'}
                unit="mm"
                description={
                    today ? `Expected today · ${today.day.daily_chance_of_rain}% chance of rain` : 'No data for today'
                }
                order={order + 6}
            />

            <DetailTile
                title="Visibility"
                icon={<VisibilityRoundedIcon />}
                value={Math.round(current.vis_km)}
                unit="km"
                description={describeVisibility(current.vis_km)}
                order={order + 7}
            />

            <DetailTile
                title="Pressure"
                icon={<SpeedRoundedIcon />}
                value={Math.round(current.pressure_mb)}
                unit="hPa"
                description={describePressure(current.pressure_mb)}
                order={order + 8}
            />

            {today && (
                <DetailTile
                    title="Moon"
                    icon={<DarkModeRoundedIcon />}
                    value={`${today.astro.moon_illumination}%`}
                    description={today.astro.moon_phase}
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
    const airQuality = forecast.current.air_quality

    if (!airQuality) {
        return (
            <DetailTile
                title="Air quality"
                icon={<AirRoundedIcon />}
                value="—"
                description="Air quality data is not available for this location."
                wide
                order={order}
            />
        )
    }

    const level = getAirQualityLevel(airQuality['us-epa-index'])

    return (
        <DetailTile
            title="Air quality"
            icon={<AirRoundedIcon />}
            value={level.label}
            description={`US EPA index ${airQuality['us-epa-index']} of 6`}
            wide
            order={order}
        >
            <Meter position={level.position} gradient={AIR_QUALITY_GRADIENT} label={`Air quality: ${level.label}`} />
            <dl className={styles.pollutants}>
                <div>
                    <dt>PM2.5</dt>
                    <dd>{airQuality.pm2_5.toFixed(1)}</dd>
                </div>
                <div>
                    <dt>PM10</dt>
                    <dd>{airQuality.pm10.toFixed(1)}</dd>
                </div>
                <div>
                    <dt>O₃</dt>
                    <dd>{airQuality.o3.toFixed(0)}</dd>
                </div>
                <div>
                    <dt>NO₂</dt>
                    <dd>{airQuality.no2.toFixed(1)}</dd>
                </div>
            </dl>
            <p className={styles.footnote}>Pollutants in μg/m³</p>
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
    const sunriseMinutes = sunrise ? minutesFromClock(sunrise) : null
    const sunsetMinutes = sunset ? minutesFromClock(sunset) : null

    if (sunriseMinutes === null || sunsetMinutes === null) {
        return (
            <DetailTile
                title="Sunrise & sunset"
                icon={<WbTwilightRoundedIcon />}
                value="—"
                description="The sun doesn't rise or set today here."
                wide
                order={order}
            />
        )
    }

    const progress = (nowMinutes - sunriseMinutes) / (sunsetMinutes - sunriseMinutes)
    const tomorrowSunriseMinutes = tomorrowSunrise ? minutesFromClock(tomorrowSunrise) : null

    let value: string
    let description: string

    if (nowMinutes < sunriseMinutes) {
        value = formatMinutes(sunriseMinutes)
        description = `Sunrise in ${formatDuration(sunriseMinutes - nowMinutes)}`
    } else if (nowMinutes < sunsetMinutes) {
        value = formatMinutes(sunsetMinutes)
        description = `Sunset in ${formatDuration(sunsetMinutes - nowMinutes)}`
    } else {
        const next = tomorrowSunriseMinutes ?? sunriseMinutes
        value = formatMinutes(next)
        description = `Sunrise tomorrow, in ${formatDuration(24 * 60 - nowMinutes + next)}`
    }

    return (
        <DetailTile
            title={nowMinutes >= sunriseMinutes && nowMinutes < sunsetMinutes ? 'Sunset' : 'Sunrise'}
            icon={<WbTwilightRoundedIcon />}
            value={value}
            description={description}
            wide
            order={order}
        >
            <SunArc progress={progress} />
            <div className={styles.sunTimes}>
                <span>
                    <small>Sunrise</small> {formatMinutes(sunriseMinutes)}
                </span>
                <span>
                    <small>Daylight</small> {formatDuration(sunsetMinutes - sunriseMinutes)}
                </span>
                <span>
                    <small>Sunset</small> {formatMinutes(sunsetMinutes)}
                </span>
            </div>
        </DetailTile>
    )
}
