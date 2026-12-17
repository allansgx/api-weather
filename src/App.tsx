import { ThemeProvider } from '@mui/material/styles'
import { Box } from '@mui/material'
import { theme } from './services/theme'
import { Dashboard } from './components/Dashboard'
import { LocationProvider } from './contexts/LocationContext'

function App() {
    return (
        <ThemeProvider theme={theme}>
            <LocationProvider>
                <Box className="container">
                    <Dashboard />
                </Box>
            </LocationProvider>
        </ThemeProvider>
    )
}

export default App
