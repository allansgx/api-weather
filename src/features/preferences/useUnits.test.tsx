import type { ReactNode } from 'react'
import { renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { PreferencesProvider } from './PreferencesContext'
import { useUnits } from './useUnits'

function setup(preferences: { units: 'metric' | 'imperial'; language: 'en' | 'pt' }) {
    localStorage.setItem('weather:preferences', JSON.stringify(preferences))
    const wrapper = ({ children }: { children: ReactNode }) => <PreferencesProvider>{children}</PreferencesProvider>
    return renderHook(() => useUnits(), { wrapper }).result.current
}

describe('useUnits', () => {
    beforeEach(() => localStorage.clear())

    it('keeps metric values as they come', () => {
        const units = setup({ units: 'metric', language: 'en' })
        expect(units.tempUnit).toBe('°C')
        expect(units.formatTemp(26.7)).toBe('27°')
        expect(units.formatSpeed(18)).toBe('18')
        expect(units.formatPressure(1013)).toBe('1,013')
    })

    it('converts to imperial', () => {
        const units = setup({ units: 'imperial', language: 'en' })
        expect(units.tempUnit).toBe('°F')
        expect(units.toTemp(100)).toBe(212)
        expect(units.formatTemp(0)).toBe('32°')
        expect(units.speedUnit).toBe('mph')
        expect(units.formatSpeed(160.9344)).toBe('100')
        expect(units.formatDistance(16.09344)).toBe('10')
        expect(units.formatPrecipitation(25.4)).toBe('1.00')
        expect(units.formatPressure(1013)).toBe('29.91')
    })

    it('uses the decimal separator of the language', () => {
        const units = setup({ units: 'metric', language: 'pt' })
        expect(units.formatPrecipitation(2.5)).toBe('2,5')
    })
})
