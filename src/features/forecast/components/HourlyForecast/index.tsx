import { useId, useState } from 'react'
import { Area, AreaChart, ReferenceDot, ReferenceLine, XAxis, YAxis } from 'recharts'
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded'
import WaterDropRoundedIcon from '@mui/icons-material/WaterDropRounded'
import type { HourForecast } from '@/features/forecast/types'
import { usePreferences } from '@/features/preferences/PreferencesContext'
import { useUnits } from '@/features/preferences/useUnits'
import { formatWeekday, getIconUrl } from '@/features/forecast/utils/weather'
import { Panel } from '@/components/ui/Panel'
import styles from './styles.module.css'

const HOURS_TO_SHOW = 24
const SECONDS_PER_HOUR = 60 * 60
const COLUMN_WIDTH = 60
const CHART_HEIGHT = 72
/** Amplitude mínima do eixo, para um dia de temperatura estável não parecer uma montanha-russa */
const MIN_TEMP_SPAN = 5
/** Abaixo disso a chance de chuva não é exibida, para não poluir a linha */
const MIN_RAIN_CHANCE = 20

interface HourPoint {
    key: string
    label: string
    temp: number
    icon: string
    condition: string
    rainChance: number
    /** Primeira hora de um novo dia (o rótulo mostra o dia da semana) */
    isDayStart: boolean
}

interface PointOptions {
    nowLabel: string
    locale: string
    toTemp: (celsius: number) => number
}

function toPoints(hours: HourForecast[], { nowLabel, locale, toTemp }: PointOptions): HourPoint[] {
    // `time_epoch` é absoluto (UTC), então a comparação funciona em qualquer fuso
    const nowEpoch = Date.now() / 1000

    return hours
        .filter((hour) => hour.time_epoch + SECONDS_PER_HOUR > nowEpoch)
        .slice(0, HOURS_TO_SHOW)
        .map((hour, index) => {
            // `time` já vem no horário local da cidade: "yyyy-MM-dd HH:mm"
            const clock = hour.time.slice(11, 16)
            const label =
                index === 0 ? nowLabel : clock === '00:00' ? formatWeekday(hour.time.slice(0, 10), locale) : clock

            return {
                key: hour.time,
                label,
                temp: Math.round(toTemp(hour.temp_c)),
                isDayStart: index > 0 && clock === '00:00',
                icon: hour.condition.icon,
                condition: hour.condition.text,
                rainChance: hour.chance_of_rain,
            }
        })
}

interface HourlyForecastProps {
    hours: HourForecast[]
    order?: number
}

export function HourlyForecast({ hours, order }: HourlyForecastProps) {
    const { t, locale } = usePreferences()
    const { toTemp } = useUnits()
    const points = toPoints(hours, { nowLabel: t('hourly.now'), locale, toTemp })
    const formatTemp = (value: number) => `${value}°`
    const [activeIndex, setActiveIndex] = useState(0)
    const gradientId = useId()

    const active = points[activeIndex] ?? points[0]
    if (!active) return null

    const width = points.length * COLUMN_WIDTH

    const temps = points.map((point) => point.temp)
    const minTemp = Math.min(...temps)
    const maxTemp = Math.max(...temps)
    const padding = Math.max(0.5, (MIN_TEMP_SPAN - (maxTemp - minTemp)) / 2)
    const domain: [number, number] = [minTemp - padding, maxTemp + padding]

    const readout = (
        <p className={styles.readout} aria-live="polite">
            <strong>{active.label}</strong>
            <span>{formatTemp(active.temp)}</span>
            <span className={styles.readoutCondition}>{active.condition}</span>
            {active.rainChance > 0 && (
                <span className={styles.readoutRain}>
                    <WaterDropRoundedIcon aria-hidden="true" /> {active.rainChance}%
                </span>
            )}
        </p>
    )

    return (
        <Panel title={t('hourly.title')} icon={<ScheduleRoundedIcon />} action={readout} order={order}>
            <div className={styles.scroller}>
                <div className={styles.track} style={{ width }} onMouseLeave={() => setActiveIndex(0)}>
                    <ol className={styles.columns} aria-label={t('hourly.listLabel')}>
                        {points.map((point, index) => (
                            <li
                                key={point.key}
                                className={styles.column}
                                style={{ width: COLUMN_WIDTH }}
                                data-active={index === activeIndex}
                                // Foco por teclado revela os detalhes da hora, como o hover do mouse
                                // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
                                tabIndex={0}
                                onMouseEnter={() => setActiveIndex(index)}
                                onFocus={() => setActiveIndex(index)}
                                aria-label={t('hourly.hourLabel', {
                                    hour: point.label,
                                    temp: formatTemp(point.temp),
                                    condition: point.condition,
                                    rain: point.rainChance,
                                })}
                            >
                                <span className={point.isDayStart ? styles.dayLabel : styles.hourLabel}>
                                    {point.label}
                                </span>
                                <img src={getIconUrl(point.icon)} alt="" width={36} height={36} />
                                <span className={styles.temp}>{formatTemp(point.temp)}</span>
                                <span className={styles.rain}>
                                    {point.rainChance >= MIN_RAIN_CHANCE && (
                                        <>
                                            <WaterDropRoundedIcon aria-hidden="true" />
                                            {point.rainChance}%
                                        </>
                                    )}
                                </span>
                                <span style={{ height: CHART_HEIGHT }} aria-hidden="true" />
                            </li>
                        ))}
                    </ol>

                    <div className={styles.chart} aria-hidden="true">
                        <AreaChart
                            width={width}
                            height={CHART_HEIGHT}
                            data={points}
                            margin={{ top: 8, right: 0, bottom: 4, left: 0 }}
                        >
                            <defs>
                                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#ffffff" stopOpacity={0.2} />
                                    <stop offset="100%" stopColor="#ffffff" stopOpacity={0.02} />
                                </linearGradient>
                            </defs>
                            <XAxis
                                dataKey="key"
                                type="category"
                                hide
                                padding={{ left: COLUMN_WIDTH / 2, right: COLUMN_WIDTH / 2 }}
                            />
                            <YAxis hide domain={domain} />
                            <ReferenceLine x={active.key} stroke="rgba(255, 255, 255, 0.45)" strokeWidth={1} />
                            <Area
                                type="monotone"
                                dataKey="temp"
                                stroke="#ffffff"
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                fill={`url(#${gradientId})`}
                                isAnimationActive={false}
                                dot={false}
                                activeDot={false}
                            />
                            <ReferenceDot
                                x={active.key}
                                y={active.temp}
                                r={5}
                                fill="#ffffff"
                                stroke="rgba(8, 16, 32, 0.45)"
                                strokeWidth={2}
                            />
                        </AreaChart>
                    </div>
                </div>
            </div>
        </Panel>
    )
}
