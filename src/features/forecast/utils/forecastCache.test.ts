import { describe, expect, it } from 'vitest'
import { makeForecast } from '@/test/fixtures'
import { loadLastForecast, saveLastForecast } from './forecastCache'

describe('forecastCache', () => {
    it('returns nothing when no forecast was saved', () => {
        expect(loadLastForecast()).toBeNull()
    })

    it('restores the saved forecast', () => {
        const forecast = makeForecast()
        saveLastForecast(forecast)
        expect(loadLastForecast()).toEqual(forecast)
    })

    it('ignores corrupted or unexpected data', () => {
        localStorage.setItem('weather:last-forecast', '{not json')
        expect(loadLastForecast()).toBeNull()

        localStorage.setItem('weather:last-forecast', JSON.stringify({ location: { name: 1 } }))
        expect(loadLastForecast()).toBeNull()
    })
})
