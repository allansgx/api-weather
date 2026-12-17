import type { ReactNode } from 'react'
import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FavoritesProvider, makeFavoriteId, useFavorites, type FavoriteCity } from './FavoritesContext'

const wrapper = ({ children }: { children: ReactNode }) => <FavoritesProvider>{children}</FavoritesProvider>

const city = (n: number): FavoriteCity => ({ id: `${n}.00,${n}.00`, query: `${n},${n}`, label: `City ${n}` })

describe('makeFavoriteId', () => {
    it('treats nearby coordinates as the same city', () => {
        expect(makeFavoriteId(51.5072, -0.1276)).toBe(makeFavoriteId(51.5051, -0.1251))
        expect(makeFavoriteId(51.5072, -0.1276)).toBe('51.51,-0.13')
    })
})

describe('FavoritesProvider', () => {
    it('adds and removes a favorite', () => {
        const { result } = renderHook(() => useFavorites(), { wrapper })

        act(() => result.current.toggleFavorite(city(1)))
        expect(result.current.isFavorite(city(1).id)).toBe(true)

        act(() => result.current.toggleFavorite(city(1)))
        expect(result.current.isFavorite(city(1).id)).toBe(false)
    })

    it('persists favorites in localStorage', () => {
        const { result } = renderHook(() => useFavorites(), { wrapper })
        act(() => result.current.toggleFavorite(city(1)))

        expect(JSON.parse(localStorage.getItem('weather:favorites') ?? '[]')).toEqual([city(1)])
    })

    it('loads saved favorites and drops invalid entries', () => {
        localStorage.setItem('weather:favorites', JSON.stringify([city(1), { id: 5 }, 'x']))
        const { result } = renderHook(() => useFavorites(), { wrapper })

        expect(result.current.favorites).toEqual([city(1)])
    })

    it('keeps at most 8 favorites, dropping the oldest', () => {
        const { result } = renderHook(() => useFavorites(), { wrapper })

        for (let n = 1; n <= 9; n++) act(() => result.current.toggleFavorite(city(n)))

        expect(result.current.favorites).toHaveLength(8)
        expect(result.current.isFavorite(city(1).id)).toBe(false)
        expect(result.current.isFavorite(city(9).id)).toBe(true)
    })

    it('syncs with changes made in another tab', () => {
        const { result } = renderHook(() => useFavorites(), { wrapper })

        act(() => {
            localStorage.setItem('weather:favorites', JSON.stringify([city(2)]))
            window.dispatchEvent(new StorageEvent('storage', { key: 'weather:favorites' }))
        })

        expect(result.current.favorites).toEqual([city(2)])
    })
})
