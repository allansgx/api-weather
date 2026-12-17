import { Button } from '@mui/material'
import CloudOffRoundedIcon from '@mui/icons-material/CloudOffRounded'
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded'
import styles from './styles.module.css'

interface ErrorStateProps {
    message: string
    onRetry: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
    return (
        <div role="alert" className={`glass ${styles.card}`}>
            <CloudOffRoundedIcon className={styles.icon} aria-hidden="true" />
            <h2 className={styles.title}>Couldn't load the forecast</h2>
            <p className={styles.message}>{message}</p>
            <p className={styles.hint}>Try again, or search for another city above.</p>
            <Button variant="outlined" color="inherit" startIcon={<RefreshRoundedIcon />} onClick={onRetry}>
                Try again
            </Button>
        </div>
    )
}
