import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded'
import WaterDropRoundedIcon from '@mui/icons-material/WaterDropRounded'
import type { ForecastDay } from '@/features/forecast/types'
import { usePreferences } from '@/features/preferences/PreferencesContext'
import { useUnits } from '@/features/preferences/useUnits'
import { formatWeekday, getIconUrl, getTemperatureColor } from '@/features/forecast/utils/weather'
import { Panel } from '@/components/ui/Panel'
import styles from './styles.module.css'

interface DailyForecastProps {
    days: ForecastDay[]
    /** Data de hoje no fuso da cidade, formato "yyyy-MM-dd" */
    today: string
    currentTemp: number
    order?: number
}

export function DailyForecast({ days, today, currentTemp, order }: DailyForecastProps) {
    const { t, locale } = usePreferences()
    const { formatTemp } = useUnits()

    // Datas ISO ("yyyy-MM-dd") podem ser comparadas como texto
    const upcomingDays = days.filter(({ date }) => date >= today)

    // Todas as barras usam a mesma escala: da menor mínima à maior máxima do período
    const rangeMin = Math.min(...upcomingDays.map(({ day }) => day.mintemp_c), currentTemp)
    const rangeMax = Math.max(...upcomingDays.map(({ day }) => day.maxtemp_c), currentTemp)
    const span = Math.max(rangeMax - rangeMin, 1)
    const toPercent = (celsius: number) => ((celsius - rangeMin) / span) * 100

    return (
        <Panel
            title={t('daily.title', { count: upcomingDays.length })}
            icon={<CalendarMonthRoundedIcon />}
            order={order}
        >
            <ol className={styles.list}>
                {upcomingDays.map(({ date, day }) => {
                    const isToday = date === today
                    const start = toPercent(day.mintemp_c)
                    const end = toPercent(day.maxtemp_c)
                    const rainChance = day.daily_will_it_rain ? day.daily_chance_of_rain : 0

                    return (
                        <li key={date} className={styles.row}>
                            <span className={styles.day}>
                                {isToday ? t('daily.today') : formatWeekday(date, locale)}
                            </span>

                            <span className={styles.condition}>
                                <img
                                    src={getIconUrl(day.condition.icon)}
                                    alt={day.condition.text}
                                    width={34}
                                    height={34}
                                />
                                <span className={styles.rain}>
                                    {rainChance > 0 && (
                                        <>
                                            <WaterDropRoundedIcon aria-hidden="true" />
                                            {rainChance}%
                                        </>
                                    )}
                                </span>
                            </span>

                            <span className={styles.min}>{formatTemp(day.mintemp_c)}</span>

                            <span
                                className={styles.track}
                                role="img"
                                aria-label={t('daily.range', {
                                    min: formatTemp(day.mintemp_c),
                                    max: formatTemp(day.maxtemp_c),
                                })}
                            >
                                <span
                                    className={styles.range}
                                    style={{
                                        left: `${start}%`,
                                        width: `${Math.max(end - start, 2)}%`,
                                        background: `linear-gradient(90deg, ${getTemperatureColor(day.mintemp_c)}, ${getTemperatureColor(day.maxtemp_c)})`,
                                    }}
                                />
                                {isToday && (
                                    <span
                                        className={styles.now}
                                        style={{ left: `${toPercent(currentTemp)}%` }}
                                        title={t('daily.now', { temp: formatTemp(currentTemp) })}
                                    />
                                )}
                            </span>

                            <span className={styles.max}>{formatTemp(day.maxtemp_c)}</span>
                        </li>
                    )
                })}
            </ol>
        </Panel>
    )
}
