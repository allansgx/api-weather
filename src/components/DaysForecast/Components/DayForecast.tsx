import { Box } from '@mui/material'
import styles from '../styles.module.css'

// A data "yyyy-MM-dd" é lida como meia-noite UTC e formatada também em UTC,
// assim o dia da semana não muda conforme o fuso horário do usuário.
const weekdayFormatter = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' })

function formatDayLabel(date: string): string {
    const weekday = weekdayFormatter.format(new Date(`${date}T00:00:00Z`))
    const dayOfMonth = Number(date.slice(8, 10))

    return `${weekday}, ${dayOfMonth}`
}

interface DayForecastProps {
    /** Formato "yyyy-MM-dd" */
    date: string
    isToday: boolean
    icon: string
    minTemp: number
    maxTemp: number
    chanceOfRain: number
}

export function DayForecast({ date, isToday, icon, minTemp, maxTemp, chanceOfRain }: DayForecastProps) {
    return (
        <Box display="flex" gap={2} justifyContent="space-around" alignItems="center">
            <Box width="120px">{isToday ? 'Today' : formatDayLabel(date)}</Box>

            <Box className={styles.rowChanceOfRain}>
                <img src={icon} width="30px" alt="Icon" />

                {chanceOfRain > 0 && <Box className={styles.labelChanceOfRain}>{chanceOfRain}%</Box>}
            </Box>

            <Box display="flex" alignItems="center">
                {minTemp}º
                <hr className={styles.linhaMinMaxTemp}></hr>
                {maxTemp}º
            </Box>
        </Box>
    )
}
