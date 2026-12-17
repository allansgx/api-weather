import { AxiosError, type AxiosResponse } from 'axios'
import { describe, expect, it } from 'vitest'
import { getErrorMessage } from './getErrorMessage'

const withResponse = (data: unknown, status = 400) =>
    new AxiosError('failed', 'ERR_BAD_REQUEST', undefined, undefined, { data, status } as AxiosResponse)

describe('getErrorMessage', () => {
    it('uses the message sent by the API', () => {
        const error = withResponse({ error: { code: 1006, message: 'No matching location found.' } })
        expect(getErrorMessage(error)).toEqual({ message: 'No matching location found.' })
    })

    it('reports a network error when there was no response', () => {
        expect(getErrorMessage(new AxiosError('Network Error'))).toEqual({ key: 'error.network' })
    })

    it('falls back to the generic message', () => {
        expect(getErrorMessage(withResponse({}, 500))).toEqual({ key: 'error.generic' })
        expect(getErrorMessage(new Error('boom'))).toEqual({ key: 'error.generic' })
    })
})
