import { createContext, useContext, useState, type ReactNode } from 'react'

export interface SelectedLocation {
    /** Valor enviado à WeatherAPI: "lat,lon", nome da cidade ou "auto:ip" */
    query: string
    /** Nome exibido na tela. Se ausente, usa o nome retornado pela WeatherAPI. */
    label?: string
}

interface LocationContextValue {
    location: SelectedLocation | null
    setLocation: (location: SelectedLocation) => void
}

const LocationContext = createContext<LocationContextValue | null>(null)

interface LocationProviderProps {
    children: ReactNode
}

function LocationProvider({ children }: LocationProviderProps) {
    const [location, setLocation] = useState<SelectedLocation | null>(null)

    return (
        <LocationContext.Provider value={{ location, setLocation }}>
            {children}
        </LocationContext.Provider>
    )
}

function useLocationContext(): LocationContextValue {
    const context = useContext(LocationContext)

    if (!context) {
        throw new Error('useLocationContext deve ser usado dentro de um <LocationProvider>')
    }

    return context
}

export { LocationProvider, useLocationContext }
