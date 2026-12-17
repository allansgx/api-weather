import AccessTimeIcon from '@mui/icons-material/AccessTime'
import { Box } from '@mui/material'
import type { HourForecast } from '../../types/weather'
import { HourWeatherCard } from '../HourWeatherCard'
import { TitleCard } from '../TitleCard'
import styles from './styles.module.css'

interface TimeForecastProps {
    hours?: HourForecast[]
}

export function TimeForecast({ hours = [] }: TimeForecastProps) {
    const currentHour = new Date().getHours()

    return (
        <Box className={`${styles.containerHour} shadowCard`}>
            <TitleCard icon={<AccessTimeIcon />} title="Time Forecast" />

            <Box className={styles.scrollHour} sx={{ display: 'flex', overflowX: 'auto' }}>
                {hours.map((hour, index) =>
                    index >= currentHour ? (
                        <HourWeatherCard
                            key={hour.time_epoch}
                            icon={hour.condition.icon}
                            hour={index === currentHour ? 'Now' : hour.time.slice(11, 13)}
                            temp={Math.trunc(hour.temp_c)}
                        />
                    ) : null,
                )}
            </Box>
        </Box>
    )
}
