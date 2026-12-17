import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import styles from './styles.module.css'

interface PanelProps {
    title?: string
    icon?: ReactNode
    /** Conteúdo extra à direita do título */
    action?: ReactNode
    className?: string
    /** Ordem de entrada na animação (cards aparecem em sequência) */
    order?: number
    children: ReactNode
}

export function Panel({ title, icon, action, className, order = 0, children }: PanelProps) {
    return (
        <motion.section
            className={`glass ${styles.panel} ${className ?? ''}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: order * 0.06, ease: [0.22, 1, 0.36, 1] }}
            aria-label={title}
        >
            {title && (
                <header className={styles.header}>
                    <h2 className={styles.title}>
                        {icon && (
                            <span className={styles.icon} aria-hidden="true">
                                {icon}
                            </span>
                        )}
                        {title}
                    </h2>
                    {action}
                </header>
            )}
            {children}
        </motion.section>
    )
}
