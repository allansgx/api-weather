import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import styles from './styles.module.css'

interface HourWeatherCardProps {
    icon: string
    hour: string
    temp: number
}

export function HourWeatherCard({ icon, hour, temp }: HourWeatherCardProps) {
    return (
        <Box className={styles.container}>
            <Typography variant="subtitle2">{hour}</Typography>

            <img className={styles.icon} src={icon} alt="icon" />

            <Typography variant="subtitle2">{temp}º</Typography>
        </Box>
    )
}
