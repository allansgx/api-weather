import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export interface FavoriteCity {
    /** Coordenadas arredondadas, usadas para comparar cidades */
    id: string
    /** Valor enviado à WeatherAPI ("lat,lon") */
    query: string
    label: string
    country?: string
}

interface FavoritesContextValue {
    favorites: FavoriteCity[]
    isFavorite: (id: string) => boolean
    toggleFavorite: (city: FavoriteCity) => void
}

const STORAGE_KEY = 'weather:favorites'
const MAX_FAVORITES = 8

/** Duas casas decimais (~1 km): a mesma cidade buscada de jeitos diferentes vira o mesmo favorito */
export function makeFavoriteId(lat: number, lon: number): string {
    return `${lat.toFixed(2)},${lon.toFixed(2)}`
}

function isFavoriteCity(value: unknown): value is FavoriteCity {
    if (typeof value !== 'object' || value === null) return false
    const city = value as Record<string, unknown>
    return typeof city.id === 'string' && typeof city.query === 'string' && typeof city.label === 'string'
}

function loadFavorites(): FavoriteCity[] {
    try {
        const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
        // Ignora entradas inválidas: o localStorage pode ter sido editado à mão
        return Array.isArray(saved) ? saved.filter(isFavoriteCity).slice(0, MAX_FAVORITES) : []
    } catch {
        return []
    }
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null)

export function FavoritesProvider({ children }: { children: ReactNode }) {
    const [favorites, setFavorites] = useState<FavoriteCity[]>(loadFavorites)

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites))
        } catch {
            // Armazenamento indisponível: segue só em memória
        }
    }, [favorites])

    // Mantém várias abas abertas em sincronia
    useEffect(() => {
        const handleStorage = (event: StorageEvent) => {
            if (event.key === STORAGE_KEY) setFavorites(loadFavorites())
        }
        window.addEventListener('storage', handleStorage)
        return () => window.removeEventListener('storage', handleStorage)
    }, [])

    const isFavorite = useCallback((id: string) => favorites.some((city) => city.id === id), [favorites])

    const toggleFavorite = useCallback((city: FavoriteCity) => {
        setFavorites((current) =>
            current.some((favorite) => favorite.id === city.id)
                ? current.filter((favorite) => favorite.id !== city.id)
                : [...current, city].slice(-MAX_FAVORITES),
        )
    }, [])

    const value = useMemo(() => ({ favorites, isFavorite, toggleFavorite }), [favorites, isFavorite, toggleFavorite])

    return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

export function useFavorites(): FavoritesContextValue {
    const context = useContext(FavoritesContext)

    if (!context) {
        throw new Error('useFavorites deve ser usado dentro de um <FavoritesProvider>')
    }

    return context
}
