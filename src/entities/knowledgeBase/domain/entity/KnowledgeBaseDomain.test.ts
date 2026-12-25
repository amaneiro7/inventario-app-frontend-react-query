import { describe, expect, it } from 'vitest'
import { KnownError } from './KnownError'
import { Manual } from './Manual'

describe('KnowledgeBase domain entities & value objects', () => {
	it('valida invariantes de Manual y serializa FormData cuando hay archivo PDF', () => {
		const pdf = new File(['%PDF-1.4'], 'manual.pdf', { type: 'application/pdf' })
		const body = Manual.create({
			id: 'man-1',
			title: '  Manual Técnico ',
			slug: ' manual-tecnico ',
			summary: ' Resumen breve ',
			manualType: 'CONFIGURATION',
			format: 'HYBRID',
			content: '# Contenido',
			documentVersion: '',
			status: 'PUBLISHED',
			file: pdf,
			removeFile: false,
			hasExistingFile: false,
			categoryIds: ['cat-1', 'cat-1'],
			modelIds: [],
			softwareIds: ['sw-1'],
			operatingSystemFamilyIds: ['1']
		}).toRequestBody()

		expect(body).toBeInstanceOf(FormData)
		const fd = body as FormData
		expect(fd.get('title')).toBe('Manual Técnico')
		expect(fd.get('documentVersion')).toBe('1.0')
		expect(fd.get('categoryIds')).toBe('["cat-1"]')
		expect(fd.get('file')).toBe(pdf)

		expect(() =>
			Manual.create({
				title: 'AB',
				slug: '',
				summary: '',
				manualType: 'USER_GUIDE',
				format: 'MARKDOWN',
				content: '# ok',
				documentVersion: '1.0',
				status: 'DRAFT',
				file: null,
				removeFile: false,
				hasExistingFile: false,
				categoryIds: [],
				modelIds: [],
				softwareIds: [],
				operatingSystemFamilyIds: []
			})
		).toThrow(/entre 3 y 200/i)

		expect(() =>
			Manual.create({
				title: 'Manual PDF',
				slug: '',
				summary: '',
				manualType: 'USER_GUIDE',
				format: 'PDF',
				content: '',
				documentVersion: '1.0',
				status: 'PUBLISHED',
				file: null,
				removeFile: false,
				hasExistingFile: false,
				categoryIds: [],
				modelIds: [],
				softwareIds: [],
				operatingSystemFamilyIds: []
			})
		).toThrow(/archivo PDF/i)
	})

	it('rechaza archivos que no sean PDF válidos', () => {
		const txt = new File(['hola'], 'notas.txt', { type: 'text/plain' })
		expect(() =>
			Manual.create({
				title: 'Manual válido',
				slug: '',
				summary: '',
				manualType: 'USER_GUIDE',
				format: 'PDF',
				content: '',
				documentVersion: '1.0',
				status: 'DRAFT',
				file: txt,
				removeFile: false,
				hasExistingFile: false,
				categoryIds: [],
				modelIds: [],
				softwareIds: [],
				operatingSystemFamilyIds: []
			})
		).toThrow(/PDF válido/i)
	})

	it('valida invariantes de KnownError y normaliza código en mayúsculas', () => {
		const payload = KnownError.create({
			code: ' err-net-02 ',
			technicalCode: ' ETIMEDOUT ',
			title: ' Error de red ',
			symptoms: ' Pierde conexión al iniciar ',
			rootCause: '  DNS local ',
			resolutionSteps: ' Limpiar caché DNS ',
			workaround: ' Usar IP directa ',
			severity: 'HIGH',
			status: 'ACTIVE',
			occurrenceCount: '5',
			categoryIds: ['cat-1', 'cat-1'],
			modelIds: [],
			softwareIds: [],
			operatingSystemFamilyIds: ['2']
		}).toPrimitives()

		expect(payload).toEqual({
			code: 'ERR-NET-02',
			technicalCode: 'ETIMEDOUT',
			title: 'Error de red',
			symptoms: 'Pierde conexión al iniciar',
			rootCause: 'DNS local',
			resolutionSteps: 'Limpiar caché DNS',
			workaround: 'Usar IP directa',
			severity: 'HIGH',
			status: 'ACTIVE',
			occurrenceCount: 5,
			categoryIds: ['cat-1'],
			modelIds: [],
			softwareIds: [],
			operatingSystemFamilyIds: ['2']
		})

		expect(() =>
			KnownError.create({
				code: 'ERR-1',
				technicalCode: '',
				title: 'Falla válida',
				symptoms: 'abc',
				rootCause: '',
				resolutionSteps: 'Reiniciar servicio',
				workaround: '',
				severity: 'LOW',
				status: 'DRAFT',
				occurrenceCount: '0',
				categoryIds: [],
				modelIds: [],
				softwareIds: [],
				operatingSystemFamilyIds: []
			})
		).toThrow(/al menos 5 caracteres/i)
	})
})
