import { describe, expect, it } from 'vitest'
import { MESSAGES } from './messages'

describe('messages', () => {
    it('has the same keys in every language', () => {
        expect(Object.keys(MESSAGES.pt).sort()).toEqual(Object.keys(MESSAGES.en).sort())
    })

    it('has no empty translations', () => {
        for (const [language, messages] of Object.entries(MESSAGES)) {
            for (const [key, text] of Object.entries(messages)) {
                expect(text.trim(), `${language}:${key}`).not.toBe('')
            }
        }
    })

    it('uses the same placeholders in every language', () => {
        const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort()
        for (const key of Object.keys(MESSAGES.en) as Array<keyof typeof MESSAGES.en>) {
            expect(placeholders(MESSAGES.pt[key]), key).toEqual(placeholders(MESSAGES.en[key]))
        }
    })
})
