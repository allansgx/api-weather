import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export interface SelectedLocation {
    /** Valor enviado à WeatherAPI: "lat,lon", nome da cidade ou "auto:ip" */
    query: string
    /** Nome exibido na tela. Se ausente, usa o nome retornado pela WeatherAPI. */
    label?: string
    /**
     * Se a localização vai para a URL (`?q=...&city=...`), para o link poder ser compartilhado.
     * Só cidades buscadas: a posição do próprio dispositivo nunca é exposta na URL.
     */
    shareable?: boolean
}

interface LocationContextValue {
    location: SelectedLocation | null
    setLocation: (location: SelectedLocation) => void
}

const LocationContext = createContext<LocationContextValue | null>(null)

function readLocationFromUrl(): SelectedLocation | null {
    const params = new URLSearchParams(window.location.search)
    const query = params.get('q')?.trim()

    if (!query) return null

    return { query, label: params.get('city')?.trim() || undefined, shareable: true }
}

function writeLocationToUrl(location: SelectedLocation | null) {
    const url = new URL(window.location.href)

    if (location?.shareable) {
        url.searchParams.set('q', location.query)
        if (location.label) url.searchParams.set('city', location.label)
        else url.searchParams.delete('city')
    } else {
        url.searchParams.delete('q')
        url.searchParams.delete('city')
    }

    if (url.href !== window.location.href) {
        window.history.replaceState(null, '', url)
    }
}

interface LocationProviderProps {
    children: ReactNode
}

function LocationProvider({ children }: LocationProviderProps) {
    const [location, setLocation] = useState<SelectedLocation | null>(readLocationFromUrl)

    useEffect(() => {
        if (location) writeLocationToUrl(location)
    }, [location])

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
