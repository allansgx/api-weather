import { Button } from '@mui/material'
import CloudOffRoundedIcon from '@mui/icons-material/CloudOffRounded'
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded'
import { usePreferences } from '@/features/preferences/PreferencesContext'
import styles from './styles.module.css'

interface ErrorStateProps {
    message: string
    onRetry: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
    const { t } = usePreferences()

    return (
        <div role="alert" className={`glass ${styles.card}`}>
            <CloudOffRoundedIcon className={styles.icon} aria-hidden="true" />
            <h2 className={styles.title}>{t('error.title')}</h2>
            <p className={styles.message}>{message}</p>
            <p className={styles.hint}>{t('error.hint')}</p>
            <Button variant="outlined" color="inherit" startIcon={<RefreshRoundedIcon />} onClick={onRetry}>
                {t('error.retry')}
            </Button>
        </div>
    )
}
