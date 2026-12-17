import type { ReactElement } from 'react'
import { Box, Typography } from '@mui/material'
import styles from './styles.module.css'

interface TitleCardProps {
    icon: ReactElement
    title: string
}

export function TitleCard({ icon, title }: TitleCardProps) {
    return (
        <>
            <Box className={styles.boxTitleCard}>
                {icon}

                <Typography variant="subtitle2">{title}</Typography>
            </Box>

            <hr className={styles.linha}></hr>
        </>
    )
}
