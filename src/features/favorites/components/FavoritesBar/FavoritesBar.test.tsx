import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { makeForecast } from '@/test/fixtures'
import { renderWithProviders } from '@/test/render'
import { FavoritesBar } from './index'

const saved = [
    { id: '51.52,-0.11', query: '51.52,-0.11', label: 'London' },
    { id: '48.86,2.35', query: '48.86,2.35', label: 'Paris', country: 'FR' },
]

describe('FavoritesBar', () => {
    beforeEach(() => {
        localStorage.setItem('weather:preferences', JSON.stringify({ units: 'metric', language: 'en' }))
    })

    it('renders nothing without favorites', () => {
        renderWithProviders(<FavoritesBar forecast={null} />)
        expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
    })

    it('lists favorites and marks the current city', () => {
        localStorage.setItem('weather:favorites', JSON.stringify(saved))
        renderWithProviders(<FavoritesBar forecast={makeForecast()} />)

        expect(screen.getByRole('navigation', { name: 'Favorite cities' })).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'London' })).toHaveAttribute('aria-current', 'location')
        expect(screen.getByRole('button', { name: /Paris/ })).not.toHaveAttribute('aria-current')
    })

    it('switches the location when a city is clicked', async () => {
        localStorage.setItem('weather:favorites', JSON.stringify(saved))
        renderWithProviders(<FavoritesBar forecast={null} />)

        await userEvent.click(screen.getByRole('button', { name: /Paris/ }))

        expect(new URLSearchParams(window.location.search).get('q')).toBe('48.86,2.35')
        expect(new URLSearchParams(window.location.search).get('city')).toBe('Paris')
    })
})
