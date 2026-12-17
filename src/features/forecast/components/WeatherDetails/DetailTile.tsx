import type { ReactNode } from 'react'
import { Panel } from '@/components/ui/Panel'
import styles from './styles.module.css'

interface DetailTileProps {
    title: string
    icon: ReactNode
    value: ReactNode
    unit?: string
    description?: string
    /** Visualização opcional abaixo do valor (medidor, bússola, arco do sol…) */
    children?: ReactNode
    wide?: boolean
    order?: number
}

export function DetailTile({ title, icon, value, unit, description, children, wide = false, order }: DetailTileProps) {
    return (
        <Panel title={title} icon={icon} className={`${styles.tile} ${wide ? styles.wide : ''}`} order={order}>
            <div className={styles.tileBody}>
                <p className={styles.value}>
                    {value}
                    {unit && <span className={styles.unit}>{unit}</span>}
                </p>
                {description && <p className={styles.description}>{description}</p>}
                {children}
            </div>
        </Panel>
    )
}
