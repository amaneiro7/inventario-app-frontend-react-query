import { describe, expect, it } from 'vitest'
import {
	buildKnownErrorPayload,
	buildManualRequestBody,
	hasManualPdf,
	validateKnownErrorForm,
	validateManualForm,
	validateManualPublishRequirements
} from './knowledgeBase.types'

describe('knowledgeBase.types helpers', () => {
	it('valida las reglas de publicación según formato MARKDOWN, PDF y HYBRID', () => {
		expect(
			validateManualPublishRequirements({
				format: 'MARKDOWN',
				content: '   ',
				hasPdf: false
			})
		).toContain('Markdown')

		expect(
			validateManualPublishRequirements({
				format: 'PDF',
				content: 'Tiene texto',
				hasPdf: false
			})
		).toContain('archivo PDF')

		expect(
			validateManualPublishRequirements({
				format: 'HYBRID',
				content: 'Solo texto',
				hasPdf: false
			})
		).toContain('Híbrido')

		expect(
			validateManualPublishRequirements({
				format: 'HYBRID',
				content: '# Guía completa',
				hasPdf: true
			})
		).toBeNull()
	})

	it('genera FormData serializando arrays JSON y removeFile cuando hay PDF adjunto', () => {
		const pdfFile = new File(['%PDF-1.4'], 'guia-vpn.pdf', { type: 'application/pdf' })
		const body = buildManualRequestBody({
			id: 'man-1',
			title: 'Configuración VPN',
			slug: 'config-vpn',
			summary: 'Guía oficial',
			manualType: 'CONFIGURATION',
			format: 'HYBRID',
			content: '## Pasos',
			documentVersion: '2.0',
			status: 'PUBLISHED',
			file: pdfFile,
			removeFile: false,
			hasExistingFile: true,
			categoryIds: ['cat-1', 'cat-1'],
			modelIds: ['mod-1'],
			softwareIds: [],
			operatingSystemFamilyIds: ['1']
		})

		expect(body).toBeInstanceOf(FormData)
		const fd = body as FormData
		expect(fd.get('file')).toBe(pdfFile)
		expect(fd.get('categoryIds')).toBe('["cat-1"]')
		expect(fd.get('modelIds')).toBe('["mod-1"]')
		expect(fd.get('removeFile')).toBe('false')
	})

	it('construye JSON cuando no hay archivo nuevo y detecta archivo existente', () => {
		expect(hasManualPdf({ fileName: 'guia.pdf' })).toBe(true)
		expect(hasManualPdf({ hasFile: false })).toBe(false)

		expect(
			validateManualForm({
				title: 'AB',
				slug: '',
				summary: '',
				manualType: 'USER_GUIDE',
				format: 'MARKDOWN',
				content: '',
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
		).toContain('entre 3 y 200')

		const jsonBody = buildManualRequestBody({
			id: 'man-1',
			title: 'Manual sin PDF',
			slug: '',
			summary: '',
			manualType: 'POLICY',
			format: 'MARKDOWN',
			content: 'Contenido normativo',
			documentVersion: '',
			status: 'DRAFT',
			file: null,
			removeFile: true,
			hasExistingFile: true,
			categoryIds: ['cat-2'],
			modelIds: [],
			softwareIds: [],
			operatingSystemFamilyIds: []
		})

		expect(jsonBody).not.toBeInstanceOf(FormData)
		expect(jsonBody).toMatchObject({
			title: 'Manual sin PDF',
			documentVersion: '1.0',
			removeFile: true,
			categoryIds: ['cat-2']
		})
	})

	it('normaliza código en mayúsculas y valida errores conocidos', () => {
		expect(
			validateKnownErrorForm({
				code: 'e',
				technicalCode: '',
				title: 'Error de red',
				symptoms: 'Sin acceso',
				rootCause: '',
				resolutionSteps: 'Reiniciar interfaz',
				workaround: '',
				severity: 'HIGH',
				status: 'ACTIVE',
				occurrenceCount: '0',
				categoryIds: [],
				modelIds: [],
				softwareIds: [],
				operatingSystemFamilyIds: []
			})
		).toContain('código')

		expect(
			buildKnownErrorPayload({
				code: ' err-vpn-01 ',
				technicalCode: 'ERR_CONNECTION_RESET',
				title: 'Falla de túnel VPN',
				symptoms: 'El cliente desconecta a los 30s',
				rootCause: 'MTU incompatible',
				resolutionSteps: 'Ajustar MTU a 1380 en perfil',
				workaround: 'Reconectar manualmente',
				severity: 'CRITICAL',
				status: 'ACTIVE',
				occurrenceCount: '3',
				categoryIds: ['cat-1'],
				modelIds: [],
				softwareIds: ['sw-1', 'sw-1'],
				operatingSystemFamilyIds: ['1']
			})
		).toEqual({
			code: 'ERR-VPN-01',
			technicalCode: 'ERR_CONNECTION_RESET',
			title: 'Falla de túnel VPN',
			symptoms: 'El cliente desconecta a los 30s',
			rootCause: 'MTU incompatible',
			resolutionSteps: 'Ajustar MTU a 1380 en perfil',
			workaround: 'Reconectar manualmente',
			severity: 'CRITICAL',
			status: 'ACTIVE',
			occurrenceCount: 3,
			categoryIds: ['cat-1'],
			modelIds: [],
			softwareIds: ['sw-1'],
			operatingSystemFamilyIds: ['1']
		})
	})
})
