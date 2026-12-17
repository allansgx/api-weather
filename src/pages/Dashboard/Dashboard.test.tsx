import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError, type AxiosResponse } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import api from '@/lib/api'
import { renderWithProviders } from '@/test/render'
import { Dashboard } from './index'

vi.mock('@/lib/api', () => ({ default: { get: vi.fn() } }))
vi.mock('@/lib/geoapi', () => ({ default: { get: vi.fn() } }))
// O lottie-web precisa de canvas ao ser importado, o que o jsdom não tem
vi.mock('lottie-react', () => ({ default: () => null }))

describe('Dashboard', () => {
    beforeEach(() => {
        vi.mocked(api.get).mockReset()
        localStorage.setItem('weather:preferences', JSON.stringify({ units: 'metric', language: 'en' }))
        // Cidade vinda de um link compartilhado: a busca começa sem pedir a posição do dispositivo
        window.history.replaceState(null, '', '/?q=Atlantis&city=Atlantis')
    })

    it('requests the forecast for the city in the URL, in the chosen language', () => {
        vi.mocked(api.get).mockReturnValue(new Promise(() => {}))
        renderWithProviders(<Dashboard />)

        expect(api.get).toHaveBeenCalledWith(
            '/forecast.json',
            expect.objectContaining({ params: expect.objectContaining({ q: 'Atlantis', days: 10, lang: 'en' }) }),
        )
    })

    it('shows the API message and lets the user try again', async () => {
        const error = new AxiosError('failed', 'ERR_BAD_REQUEST', undefined, undefined, {
            status: 400,
            data: { error: { code: 1006, message: 'No matching location found.' } },
        } as AxiosResponse)
        vi.mocked(api.get).mockRejectedValue(error)
        renderWithProviders(<Dashboard />)

        expect(await screen.findByRole('alert')).toHaveTextContent('No matching location found.')
        expect(api.get).toHaveBeenCalledTimes(1) // erros 4xx não são repetidos sozinhos

        await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
        expect(api.get).toHaveBeenCalledTimes(2)
    })

    it('shows the translated network error', async () => {
        vi.mocked(api.get).mockRejectedValue(new AxiosError('Network Error'))
        renderWithProviders(<Dashboard />)

        expect(await screen.findByRole('alert', undefined, { timeout: 5000 })).toHaveTextContent(
            'Could not reach the weather service',
        )
    })
})
