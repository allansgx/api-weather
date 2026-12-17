import { lazy, Suspense, type ComponentProps } from 'react'
import { useInView } from '@/hooks/useInView'
import { usePreferences } from '@/features/preferences/PreferencesContext'
import styles from './styles.module.css'

// O mapa (MapLibre) é a parte mais pesada do app (~1,6 MB): só é baixado
// quando o usuário chega perto dele na página
const RadarMap = lazy(() => import('@/features/radar/components/RadarMap'))

export function LazyRadarMap(props: ComponentProps<typeof RadarMap>) {
    const { t } = usePreferences()
    const { ref, isInView } = useInView<HTMLDivElement>()

    return (
        <div ref={ref}>
            {isInView ? (
                <Suspense fallback={<Placeholder>{t('radar.loading')}</Placeholder>}>
                    <RadarMap {...props} />
                </Suspense>
            ) : (
                <Placeholder>{t('radar.loading')}</Placeholder>
            )}
        </div>
    )
}

function Placeholder({ children }: { children: string }) {
    return <div className={`glass ${styles.placeholder}`}>{children}</div>
}
