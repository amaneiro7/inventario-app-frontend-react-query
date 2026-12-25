import { describe, expect, it } from 'vitest'
import { LocationName } from './LocationName'

describe('LocationName', () => {
	it('valida nombres correctos y calcula mensajes de error de forma pura sin estado estático', () => {
		expect(LocationName.isValid('Torre Principal (Piso 2)')).toBe(true)
		expect(LocationName.isValid('AB')).toBe(false)
		expect(LocationName.isValid('Sede@#')).toBe(false)

		const shortMsg = LocationName.invalidMessage('AB')
		const badCharMsg = LocationName.invalidMessage('Sede@#')

		expect(shortMsg).toMatch(/entre 3 y 100/i)
		expect(badCharMsg).toMatch(/caracteres especiales/i)
		expect(LocationName.invalidMessage('AB')).toBe(shortMsg)
		expect(badCharMsg).not.toMatch(/entre 3 y 100/i)
	})
})
