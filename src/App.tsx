import { ThemeProvider } from '@mui/material/styles'
import { MotionConfig } from 'motion/react'
import { theme } from './services/theme'
import { Dashboard } from './components/Dashboard'
import { LocationProvider } from './contexts/LocationContext'
import { PreferencesProvider } from './contexts/PreferencesContext'
import { FavoritesProvider } from './contexts/FavoritesContext'

function App() {
    return (
        <ThemeProvider theme={theme}>
            {/* Respeita a preferência do sistema por menos movimento */}
            <MotionConfig reducedMotion="user">
                <PreferencesProvider>
                    <FavoritesProvider>
                        <LocationProvider>
                            <Dashboard />
                        </LocationProvider>
                    </FavoritesProvider>
                </PreferencesProvider>
            </MotionConfig>
        </ThemeProvider>
    )
}

export default App
