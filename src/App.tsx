import { ThemeProvider } from '@mui/material/styles'
import { MotionConfig } from 'motion/react'
import { theme } from './services/theme'
import { Dashboard } from './components/Dashboard'
import { LocationProvider } from './contexts/LocationContext'

function App() {
    return (
        <ThemeProvider theme={theme}>
            {/* Respeita a preferência do sistema por menos movimento */}
            <MotionConfig reducedMotion="user">
                <LocationProvider>
                    <Dashboard />
                </LocationProvider>
            </MotionConfig>
        </ThemeProvider>
    )
}

export default App
