import { describe, expect, it } from 'vitest'
import {
    describeFeelsLike,
    describeHumidity,
    describePressure,
    describeVisibility,
    formatDuration,
    formatLongDate,
    formatMinutes,
    formatWeekday,
    getAirQualityLevel,
    getIconUrl,
    getMoonPhaseKey,
    getTemperatureColor,
    getUvLevel,
    minutesFromClock,
    minutesFromLocalTime,
    windDirectionIndex,
} from './weather'

describe('getIconUrl', () => {
    it('adds the protocol the API leaves out', () => {
        expect(getIconUrl('//cdn.weatherapi.com/weather/64x64/day/116.png')).toBe(
            'https://cdn.weatherapi.com/weather/64x64/day/116.png',
        )
    })

    it('switches to the larger icon', () => {
        expect(getIconUrl('//cdn.weatherapi.com/weather/64x64/day/116.png', 128)).toContain('/128x128/')
    })
})

describe('time helpers', () => {
    it('reads minutes from a local time string', () => {
        expect(minutesFromLocalTime('2026-12-17 21:26')).toBe(1286)
    })

    it.each([
        ['06:12 AM', 372],
        ['12:00 AM', 0],
        ['12:30 PM', 750],
        ['07:45 PM', 1185],
    ])('reads the clock %s', (clock, minutes) => {
        expect(minutesFromClock(clock)).toBe(minutes)
    })

    it('returns null for text that is not a clock', () => {
        expect(minutesFromClock('No moonrise')).toBeNull()
    })

    it('formats minutes as HH:mm', () => {
        expect(formatMinutes(1286)).toBe('21:26')
        expect(formatMinutes(5)).toBe('00:05')
    })

    it('formats durations per language', () => {
        expect(formatDuration(195, 'en-US')).toBe('3h 15m')
        expect(formatDuration(195, 'pt-BR')).toBe('3h 15min')
        expect(formatDuration(120, 'en-US')).toBe('2h')
        expect(formatDuration(45, 'pt-BR')).toBe('45min')
    })
})

describe('date formatting', () => {
    it('does not shift the day with the user time zone', () => {
        expect(formatLongDate('2026-12-17 21:26', 'en-US')).toBe('Thursday, December 17')
        expect(formatWeekday('2026-12-18', 'en-US')).toBe('Fri')
    })

    it('follows the language', () => {
        expect(formatLongDate('2026-12-17 21:26', 'pt-BR')).toBe('Quinta-feira, 17 de dezembro')
        expect(formatWeekday('2026-12-18', 'pt-BR')).toBe('Sex')
    })
})

describe('windDirectionIndex', () => {
    it.each([
        [0, 0],
        [90, 4],
        [180, 8],
        [270, 12],
        [359, 0],
        [-90, 12],
        [450, 4],
    ])('%i° -> %i', (degree, index) => {
        expect(windDirectionIndex(degree)).toBe(index)
    })
})

describe('qualitative levels', () => {
    it('classifies the UV index', () => {
        expect(getUvLevel(1).key).toBe('uv.low')
        expect(getUvLevel(4).key).toBe('uv.moderate')
        expect(getUvLevel(7).key).toBe('uv.high')
        expect(getUvLevel(9).key).toBe('uv.veryHigh')
        expect(getUvLevel(14).key).toBe('uv.extreme')
        expect(getUvLevel(14).position).toBe(1)
    })

    it('clamps the air quality index between 1 and 6', () => {
        expect(getAirQualityLevel(0).key).toBe('aqi.1')
        expect(getAirQualityLevel(3).key).toBe('aqi.3')
        expect(getAirQualityLevel(9).key).toBe('aqi.6')
    })

    it('describes humidity, visibility and pressure', () => {
        expect(describeHumidity(20)).toBe('humidity.dry')
        expect(describeHumidity(50)).toBe('humidity.comfortable')
        expect(describeHumidity(95)).toBe('humidity.veryHumid')
        expect(describeVisibility(12)).toBe('visibility.perfect')
        expect(describeVisibility(1)).toBe('visibility.poor')
        expect(describePressure(1000)).toBe('pressure.low')
        expect(describePressure(1030)).toBe('pressure.high')
        expect(describePressure(1015)).toBe('pressure.normal')
    })

    it('compares feels-like with the actual temperature', () => {
        expect(describeFeelsLike(25, 20)).toBe('feelsLike.warmer')
        expect(describeFeelsLike(15, 20)).toBe('feelsLike.cooler')
        expect(describeFeelsLike(20.5, 20)).toBe('feelsLike.similar')
    })
})

describe('getMoonPhaseKey', () => {
    it('maps the English phase from the API', () => {
        expect(getMoonPhaseKey('Waxing Gibbous')).toBe('moon.Waxing Gibbous')
        expect(getMoonPhaseKey('  full moon ')).toBe('moon.Full Moon')
    })

    it('returns null for unknown phases', () => {
        expect(getMoonPhaseKey('Blue Moon')).toBeNull()
    })
})

describe('getTemperatureColor', () => {
    it('clamps at both ends of the scale', () => {
        expect(getTemperatureColor(-30)).toBe('rgb(76,141,235)')
        expect(getTemperatureColor(60)).toBe('rgb(232,92,64)')
    })

    it('hits a stop exactly and interpolates between stops', () => {
        expect(getTemperatureColor(20)).toBe('rgb(226,228,222)')
        expect(getTemperatureColor(15)).toBe('rgb(176,207,231)')
    })
})
