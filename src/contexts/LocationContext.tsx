import { createContext, useContext, useState, type ReactNode } from 'react'

interface LocationContextValue {
    location: string
    setLocation: (location: string) => void
}

const LocationContext = createContext<LocationContextValue | null>(null)

interface LocationProviderProps {
    children: ReactNode
}

function LocationProvider({ children }: LocationProviderProps) {
    const [location, setLocation] = useState('')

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
