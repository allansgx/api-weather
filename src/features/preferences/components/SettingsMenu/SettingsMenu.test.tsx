import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/test/render'
import { SettingsMenu } from './index'

const stored = () => JSON.parse(localStorage.getItem('weather:preferences') ?? '{}') as Record<string, string>

describe('SettingsMenu', () => {
    beforeEach(() => {
        localStorage.setItem('weather:preferences', JSON.stringify({ units: 'metric', language: 'en' }))
    })

    it('switches units and saves the choice', async () => {
        renderWithProviders(<SettingsMenu />)
        await userEvent.click(screen.getByRole('button', { name: 'Settings' }))

        expect(screen.getByRole('button', { name: '°C · km/h' })).toHaveAttribute('aria-pressed', 'true')
        await userEvent.click(screen.getByRole('button', { name: '°F · mph' }))

        expect(screen.getByRole('button', { name: '°F · mph' })).toHaveAttribute('aria-pressed', 'true')
        expect(stored().units).toBe('imperial')
    })

    it('switches the language and translates the interface', async () => {
        renderWithProviders(<SettingsMenu />)
        await userEvent.click(screen.getByRole('button', { name: 'Settings' }))
        await userEvent.click(screen.getByRole('button', { name: 'Português' }))

        expect(stored().language).toBe('pt')
        expect(screen.getByText('Idioma')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Configurações', hidden: true })).toBeInTheDocument()
    })

    it('does not offer to install when the browser has not asked for it', async () => {
        renderWithProviders(<SettingsMenu />)
        await userEvent.click(screen.getByRole('button', { name: 'Settings' }))

        expect(screen.queryByRole('button', { name: 'Install app' })).not.toBeInTheDocument()
    })
})
