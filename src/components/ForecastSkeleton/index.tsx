import { Box, Skeleton } from '@mui/material'
import dashboardStyles from '../Dashboard/styles.module.css'

const skeletonColor = { bgcolor: 'rgba(255, 255, 255, 0.1)' }

export function ForecastSkeleton() {
    return (
        <Box className={dashboardStyles.content} aria-busy="true" aria-label="Loading forecast">
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, p: '10px' }}>
                <Skeleton variant="text" width={140} height={32} sx={skeletonColor} />
                <Skeleton variant="rounded" width={180} height={64} sx={skeletonColor} />
                <Skeleton variant="text" width={160} height={32} sx={skeletonColor} />
                <Skeleton variant="text" width={130} height={20} sx={skeletonColor} />
            </Box>

            <Box className={dashboardStyles.boxCards}>
                <Skeleton variant="rounded" height={150} sx={{ ...skeletonColor, borderRadius: '10px' }} />
                <Skeleton variant="rounded" height={180} sx={{ ...skeletonColor, borderRadius: '10px' }} />
            </Box>
        </Box>
    )
}
