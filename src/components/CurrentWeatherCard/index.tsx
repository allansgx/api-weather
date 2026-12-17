import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import styles from './styles.module.css'

interface CurrentWeatherCardProps {
    currentTemp: number
    condition: string
    max: number
    min: number
    icon: string
}

export function CurrentWeatherCard({ currentTemp, icon, condition, max, min }: CurrentWeatherCardProps) {
    return (
        <Box className={styles.container}>
            <Typography variant="h6">Current Weather</Typography>
            <Box className={styles.temperature}>
                <Typography className={styles.temp} variant="h2">
                    {currentTemp}º
                </Typography>

                <img src={icon} alt="Icon" />
            </Box>
            <Typography variant="h6">{condition}</Typography>
            <Box className={styles.variant}>
                <Typography variant="subtitle2">Max.: {max}º</Typography>
                <Typography variant="subtitle2">Min.: {min}º</Typography>
            </Box>
        </Box>
    )
}
