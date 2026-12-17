import { Box, Button, Typography } from '@mui/material'
import CloudOffIcon from '@mui/icons-material/CloudOff'

interface ErrorStateProps {
    message: string
    onRetry: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
    return (
        <Box
            role="alert"
            className="shadowCard"
            sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 1.5,
                mt: 4,
                px: 4,
                py: 3,
                borderRadius: '10px',
                bgcolor: 'rgba(0, 0, 0, 0.1)',
                textAlign: 'center',
                maxWidth: '90%',
            }}
        >
            <CloudOffIcon sx={{ fontSize: 48, opacity: 0.8 }} />
            <Typography variant="h6">Couldn't load the forecast</Typography>
            <Typography variant="body2" sx={{ opacity: 0.8 }}>
                {message}
            </Typography>
            <Button variant="outlined" onClick={onRetry}>
                Try again
            </Button>
        </Box>
    )
}
