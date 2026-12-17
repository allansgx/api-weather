import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/test/render'
import geoapi from '@/lib/geoapi'
import { SearchDialog } from './index'

vi.mock('@/lib/geoapi', () => ({ default: { get: vi.fn() } }))

const places = [
    {
        formatted: 'Lisbon, Portugal',
        city: 'Lisbon',
        country: 'Portugal',
        country_code: 'pt',
        lat: 38.72,
        lon: -9.14,
        place_id: '1',
    },
    {
        formatted: 'Lisburn, UK',
        city: 'Lisburn',
        country: 'United Kingdom',
        country_code: 'gb',
        lat: 54.5,
        lon: -6.0,
        place_id: '2',
    },
]

describe('SearchDialog', () => {
    beforeEach(() => {
        vi.mocked(geoapi.get).mockReset()
        localStorage.setItem('weather:preferences', JSON.stringify({ units: 'metric', language: 'en' }))
        window.history.replaceState(null, '', '/')
    })

    it('searches as you type, with the interface language', async () => {
        vi.mocked(geoapi.get).mockResolvedValue({ data: { results: places } })
        renderWithProviders(<SearchDialog open onClose={() => {}} />)

        await userEvent.type(screen.getByRole('combobox'), 'Lis')

        expect(await screen.findByRole('option', { name: /Lisbon/ })).toBeInTheDocument()
        expect(geoapi.get).toHaveBeenCalledTimes(1)
        expect(geoapi.get).toHaveBeenCalledWith(
            '/geocode/autocomplete',
            expect.objectContaining({ params: expect.objectContaining({ text: 'Lis', lang: 'en' }) }),
        )
    })

    it('selects a result with the keyboard and closes', async () => {
        vi.mocked(geoapi.get).mockResolvedValue({ data: { results: places } })
        const onClose = vi.fn()
        renderWithProviders(<SearchDialog open onClose={onClose} />)

        await userEvent.type(screen.getByRole('combobox'), 'Lis')
        await screen.findByRole('option', { name: /Lisbon/ })
        await userEvent.keyboard('{ArrowDown}{Enter}')

        expect(onClose).toHaveBeenCalled()
        await waitFor(() => expect(new URLSearchParams(window.location.search).get('city')).toBe('Lisburn'))
    })

    it('does not search for very short text', async () => {
        renderWithProviders(<SearchDialog open onClose={() => {}} />)
        await userEvent.type(screen.getByRole('combobox'), 'L')

        expect(geoapi.get).not.toHaveBeenCalled()
    })

    it('lists favorites when the field is empty', () => {
        localStorage.setItem(
            'weather:favorites',
            JSON.stringify([{ id: '51.52,-0.11', query: '51.52,-0.11', label: 'London' }]),
        )
        renderWithProviders(<SearchDialog open onClose={() => {}} />)

        expect(screen.getByRole('listbox', { name: 'Favorites' })).toBeInTheDocument()
        expect(screen.getByRole('option', { name: /London/ })).toBeInTheDocument()
    })
})
