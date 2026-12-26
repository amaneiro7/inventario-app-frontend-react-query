import { describe, expect, it } from 'vitest'
import {
	TICKET_ATTACHMENT_MAX_SIZE_BYTES,
	validateTicketAttachmentFile
} from './value-object/TicketAttachmentFile'
import { validateTicketCsatRating } from './value-object/TicketCsatRating'
import { TicketDescription } from './value-object/TicketDescription'
import { TicketTitle } from './value-object/TicketTitle'

describe('Ticket domain value objects', () => {
	it('validates TicketTitle length bounds and trims whitespace', () => {
		expect(() => new TicketTitle('  ab ')).toThrow(/al menos 3/i)
		expect(() => new TicketTitle('a'.repeat(201))).toThrow(/200/)
		expect(new TicketTitle('  Falla de red  ').value).toBe('Falla de red')
	})

	it('validates TicketDescription minimum length', () => {
		expect(() => new TicketDescription('  abc ')).toThrow(/al menos 5/i)
		expect(new TicketDescription('  Sin acceso a correo  ').value).toBe('Sin acceso a correo')
	})

	it('validates CSAT rating integer between 1 and 5', () => {
		expect(validateTicketCsatRating(0)).toMatch(/entre 1 y 5/i)
		expect(validateTicketCsatRating(6)).toMatch(/entre 1 y 5/i)
		expect(validateTicketCsatRating(3.5)).toMatch(/entre 1 y 5/i)
		expect(validateTicketCsatRating(5)).toBeNull()
	})

	it('validates ticket attachments (JPG, PNG, WebP, PDF <= 10 MB)', () => {
		expect(validateTicketAttachmentFile(null)).toMatch(/seleccionar/i)

		const exe = new File(['MZ'], 'virus.exe', { type: 'application/octet-stream' })
		expect(validateTicketAttachmentFile(exe)).toMatch(/JPG, PNG, WebP o PDF/i)

		const spoofed = new File(['bad'], 'foto.png', { type: 'text/plain' })
		expect(validateTicketAttachmentFile(spoofed)).toMatch(/Tipo de archivo/i)

		const empty = new File([], 'doc.pdf', { type: 'application/pdf' })
		expect(validateTicketAttachmentFile(empty)).toMatch(/vacío/i)

		const oversized = new File(
			[new Uint8Array(TICKET_ATTACHMENT_MAX_SIZE_BYTES + 1)],
			'big.pdf',
			{ type: 'application/pdf' }
		)
		expect(validateTicketAttachmentFile(oversized)).toMatch(/10 MB/i)

		const valid = new File(['%PDF'], 'evidencia.pdf', { type: 'application/pdf' })
		expect(validateTicketAttachmentFile(valid)).toBeNull()
	})
})
