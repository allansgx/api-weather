import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import { Box } from '@mui/material'
import type { ForecastDay } from '../../types/weather'
import { TitleCard } from '../TitleCard'
import { DayForecast } from './Components/DayForecast'
import styles from './styles.module.css'

interface DaysForecastProps {
    days?: ForecastDay[]
}

export function DaysForecast({ days = [] }: DaysForecastProps) {
    return (
        <Box className={`${styles.container} shadowCard`}>
            <TitleCard icon={<CalendarMonthIcon />} title="Days Forecast" />

            <Box className={styles.listDaysForecast}>
                {days.map(({ date, day }) => (
                    <DayForecast
                        key={date}
                        date={date}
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
