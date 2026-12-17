import { QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider } from '@mui/material/styles'
import { MotionConfig } from 'motion/react'
import { queryClient } from '@/lib/queryClient'
import { theme } from '@/lib/theme'
import { Dashboard } from '@/pages/Dashboard'
import { LocationProvider } from '@/features/location/LocationContext'
import { PreferencesProvider } from '@/features/preferences/PreferencesContext'
import { FavoritesProvider } from '@/features/favorites/FavoritesContext'

function App() {
    return (
        <QueryClientProvider client={queryClient}>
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
        </QueryClientProvider>
    )
}

export default App
