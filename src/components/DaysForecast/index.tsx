import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import { Box } from '@mui/material'
import type { ForecastDay } from '../../types/weather'
import { TitleCard } from '../TitleCard'
import { DayForecast } from './Components/DayForecast'
import styles from './styles.module.css'

interface DaysForecastProps {
    days?: ForecastDay[]
    /** Data de hoje no fuso da cidade, formato "yyyy-MM-dd" */
    today: string
}

export function DaysForecast({ days = [], today }: DaysForecastProps) {
    // Datas ISO ("yyyy-MM-dd") podem ser comparadas como texto
    const upcomingDays = days.filter(({ date }) => date >= today)

    return (
        <Box className={`${styles.container} shadowCard`}>
            <TitleCard icon={<CalendarMonthIcon />} title="Days Forecast" />

            <Box className={styles.listDaysForecast}>
                {upcomingDays.map(({ date, day }) => (
                    <DayForecast
                        key={date}
                        date={date}
                        isToday={date === today}
                        icon={day.condition.icon}
                        maxTemp={Math.trunc(day.maxtemp_c)}
                        minTemp={Math.trunc(day.mintemp_c)}
                        chanceOfRain={day.daily_will_it_rain ? day.daily_chance_of_rain : 0}
                    />
                ))}
            </Box>
        </Box>
    )
}
