import { motion } from 'motion/react'
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded'
import type { WeatherAlert } from '@/features/forecast/types'
import { usePreferences } from '@/features/preferences/PreferencesContext'
import styles from './styles.module.css'

interface AlertBannerProps {
    alerts: WeatherAlert[]
}

function formatExpires(expires: string, locale: string): string | null {
    const date = new Date(expires)
    if (Number.isNaN(date.getTime())) return null
    return new Intl.DateTimeFormat(locale, { weekday: 'short', hour: '2-digit', minute: '2-digit' }).format(date)
}

/** Alertas oficiais de tempo severo. A API costuma repetir o mesmo alerta em vários idiomas. */
export function AlertBanner({ alerts }: AlertBannerProps) {
    const { t, locale } = usePreferences()
    const uniqueAlerts = alerts.filter(
        (alert, index) =>
            alerts.findIndex((other) => other.event === alert.event && other.effective === alert.effective) === index,
    )

    const [first, ...others] = uniqueAlerts
    if (!first) return null

    const expires = formatExpires(first.expires, locale)

    return (
        <motion.details
            className={`glass ${styles.banner}`}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            role="alert"
        >
            <summary className={styles.summary}>
                <WarningAmberRoundedIcon className={styles.icon} aria-hidden="true" />
                <span className={styles.text}>
                    <strong>{first.event || first.headline}</strong>
                    <span className={styles.meta}>
                        {first.severity && `${first.severity} · `}
                        {expires ? t('alerts.until', { time: expires }) : first.areas}
                        {others.length > 0 && ` · ${t('alerts.more', { count: others.length })}`}
                    </span>
                </span>
                <span className={styles.toggle}>{t('alerts.details')}</span>
            </summary>

            <div className={styles.body}>
                {uniqueAlerts.map((alert) => (
                    <article key={`${alert.event}-${alert.effective}`} className={styles.alert}>
                        <h3>{alert.headline || alert.event}</h3>
                        {alert.desc && <p>{alert.desc}</p>}
                        {alert.instruction && <p className={styles.instruction}>{alert.instruction}</p>}
                    </article>
                ))}
            </div>
        </motion.details>
    )
}
