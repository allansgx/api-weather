import { Skeleton } from '@mui/material'
import dashboardStyles from '@/pages/Dashboard/styles.module.css'
import { usePreferences } from '@/features/preferences/PreferencesContext'
import styles from './styles.module.css'

const tone = { bgcolor: 'rgba(255, 255, 255, 0.1)' }

/** Mesmo layout do painel, para a tela não "pular" quando os dados chegam */
export function ForecastSkeleton() {
    const { t } = usePreferences()

    return (
        <div className={dashboardStyles.layout} aria-busy="true" aria-label={t('loading.forecast')}>
            <div className={dashboardStyles.sidebar}>
                <div className={styles.hero}>
                    <Skeleton variant="text" width={180} height={40} sx={tone} />
                    <Skeleton variant="text" width={220} height={22} sx={tone} />
                    <Skeleton variant="rounded" width={200} height={110} sx={{ ...tone, mt: 1 }} />
                    <Skeleton variant="text" width={160} height={32} sx={tone} />
                </div>
                <Skeleton variant="rounded" height={480} sx={{ ...tone, borderRadius: '22px' }} />
            </div>

            <div className={dashboardStyles.mainColumn}>
                <Skeleton variant="rounded" height={230} sx={{ ...tone, borderRadius: '22px' }} />
                <div className={styles.grid}>
                    {Array.from({ length: 10 }, (_, index) => (
                        <Skeleton
                            key={index}
                            variant="rounded"
                            height={index < 2 ? 190 : 150}
                            className={index < 2 ? styles.wide : undefined}
                            sx={{ ...tone, borderRadius: '22px' }}
                        />
                    ))}
                </div>
            </div>
        </div>
    )
}
