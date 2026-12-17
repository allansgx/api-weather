import { Box } from '@mui/material'
import styles from '../styles.module.css'

// TODO: ordem incorreta (getUTCDay() retorna 0 para domingo) e mistura de UTC com
// horário local no cálculo do dia. Será corrigido junto com os bugs de data.
const DAYS_OF_THE_WEEK = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

interface DayForecastProps {
    /** Formato "yyyy-MM-dd" */
    date: string
    icon: string
    minTemp: number
    maxTemp: number
    chanceOfRain: number
}

export function DayForecast({ date, icon, minTemp, maxTemp, chanceOfRain }: DayForecastProps) {
    const dateForecast = new Date(date)
    const dayOfTheWeek = dateForecast.getUTCDay()
    const dayOfMonth = dateForecast.getDate()

    const currentDay = new Date().getDate()

    if (currentDay > dayOfMonth) {
        return null
    }

    return (
        <Box display="flex" gap={2} justifyContent="space-around" alignItems="center">
            <Box width="120px">
                {dayOfMonth === currentDay ? 'Today' : `${DAYS_OF_THE_WEEK[dayOfTheWeek]}, ${dayOfMonth}`}
            </Box>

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
