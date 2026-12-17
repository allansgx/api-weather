import AccessTimeIcon from '@mui/icons-material/AccessTime'
import { Box } from '@mui/material'
import type { HourForecast } from '../../types/weather'
import { HourWeatherCard } from '../HourWeatherCard'
import { TitleCard } from '../TitleCard'
import styles from './styles.module.css'

const HOURS_TO_SHOW = 24
const SECONDS_PER_HOUR = 60 * 60

interface TimeForecastProps {
    hours?: HourForecast[]
}

export function TimeForecast({ hours = [] }: TimeForecastProps) {
    // `time_epoch` é absoluto (UTC), então a comparação funciona para qualquer
    // fuso horário, e não só para o do computador do usuário.
    const nowEpoch = Date.now() / 1000
    const upcomingHours = hours
        .filter((hour) => hour.time_epoch + SECONDS_PER_HOUR > nowEpoch)
        .slice(0, HOURS_TO_SHOW)

    return (
        <Box className={`${styles.containerHour} shadowCard`}>
            <TitleCard icon={<AccessTimeIcon />} title="Time Forecast" />

            <Box className={styles.scrollHour} sx={{ display: 'flex', overflowX: 'auto' }}>
                {upcomingHours.map((hour, index) => (
                    <HourWeatherCard
                        key={hour.time_epoch}
                        icon={hour.condition.icon}
                        // `time` já vem no horário local da cidade: "yyyy-MM-dd HH:mm"
                        hour={index === 0 ? 'Now' : hour.time.slice(11, 13)}
                        temp={Math.trunc(hour.temp_c)}
                    />
                ))}
            </Box>
        </Box>
    )
}
