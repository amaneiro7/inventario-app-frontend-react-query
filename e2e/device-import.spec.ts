import { expect, test, type Route } from '@playwright/test'
import { bootstrapMockSession } from './helpers/mockSession'

const FULL_IMPORT_PERMISSIONS = [
	'imports:preview',
	'imports:apply',
	'imports:read-aliases',
	'imports:manage-aliases',
	'hard-drive-types:read-list'
]

const PREVIEW_ONLY_PERMISSIONS = [
	'imports:preview',
	'hard-drive-types:read-list'
]

function createMockPreview(withUnresolved: boolean) {
	return {
		sheetName: 'Data',
		summary: {
			totalRows: 3,
			toCreate: 1,
			toUpdate: 1,
			unchanged: 0,
			needsReview: 1,
			unresolvedDependenciesCount: withUnresolved ? 1 : 0,
			errorsSheetRows: 1
		},
		errorsSheet: {
			totalRows: 1,
			byErrorType: { 'Puerto 135 No responde': 1 },
			sample: [
				{
					ip: '10.100.1.132',
					nombre: 'PC-ERR-01',
					error: 'Puerto 135 No responde'
				}
			]
		},
		unresolvedDependencies: withUnresolved
			? [
					{
						entityType: 'LOCATION',
						sourceValue: 'Torre BNC Piso 5',
						normalizedSource: 'torre bnc piso 5',
						affectedRowsCount: 1,
						sampleRowNumbers: [2],
						reason: 'Ubicación no encontrada en el catálogo.',
						suggestions: [
							{
								id: 'loc-sede-5',
								label: 'Sede Administrativa - Piso 5',
								confidence: 0.92
							}
						]
					}
				]
			: [],
		items: [
			{
				rowNumber: 2,
				action: 'CREATE',
				matchedBy: null,
				existingDeviceId: null,
				existingVersion: null,
				serial: 'SER-NEW-01',
				computerName: 'PC-NEW-01',
				ipAddress: '10.100.1.50',
				ubicacion: 'Sede Administrativa - Piso 5',
				usuario: 'BNC\\jdoe',
				diffs: [],
				reasons: [],
				warnings: []
			},
			{
				rowNumber: 3,
				action: 'UPDATE',
				matchedBy: 'serial',
				existingDeviceId: 'dev-1',
				existingVersion: 2,
				serial: 'SNE2E001',
				computerName: 'PC-E2E-001',
				ipAddress: '10.100.1.51',
				ubicacion: 'Sede Principal',
				usuario: 'BNC\\asmith',
				diffs: [
					{
						field: 'hardDriveTypeId',
						oldValue: '1',
						newValue: '2',
						oldLabel: 'HDD',
						newLabel: 'SDD'
					}
				],
				reasons: [],
				warnings: []
			},
			{
				rowNumber: 4,
				action: 'NEEDS_REVIEW',
				matchedBy: null,
				existingDeviceId: null,
				existingVersion: null,
				serial: 'To Be Filled By O.E.M.',
				computerName: 'PC-GEN-01',
				ipAddress: '10.100.1.60',
				ubicacion: 'Agencia (001) San Bernardino',
				usuario: '',
				diffs: [],
				reasons: ['Serial genérico o vacío requiere revisión manual.'],
				warnings: []
			}
		]
	}
}

async function handleCommonImportMocks(route: Route, url: string, method: string) {
	if (url.includes('/harddrivetypes') && method === 'GET') {
		await route.fulfill({
			json: {
				data: [{ id: '2', name: 'SDD' }],
				info: { total: 1, page: 1, totalPage: 1 }
			}
		})
		return true
	}
	if (url.includes('/imports/aliases') && method === 'GET') {
		await route.fulfill({ json: { data: [] } })
		return true
	}
	return false
}

test.describe('Importación Masiva de Equipos (Wizard 3 pasos y Permisos)', () => {
	test('flujo completo: dry-run, hoja errores, resolver alias, bloqueo NEEDS_REVIEW y aplicar', async ({
		page
	}) => {
		let previewCalls = 0
		let savedAliasesBody: unknown = null
		let applyCalled = false

		await bootstrapMockSession(page, {
			permissions: FULL_IMPORT_PERMISSIONS,
			onApiRequest: async (route, url, method) => {
				if (url.includes('/imports/devices/preview') && method === 'POST') {
					previewCalls += 1
					await route.fulfill({
						json: createMockPreview(previewCalls === 1)
					})
					return true
				}
				if (url.includes('/imports/aliases') && method === 'POST') {
					savedAliasesBody = route.request().postDataJSON()
					await route.fulfill({
						json: {
							message: 'Alias guardados correctamente.',
							data: []
						}
					})
					return true
				}
				if (url.includes('/imports/devices/apply') && method === 'POST') {
					applyCalled = true
					await route.fulfill({
						json: {
							sheetName: 'Data',
							persistedAliasesCount: 1,
							summary: {
								totalEvaluated: 3,
								created: 1,
								updated: 1,
								skippedUnchanged: 0,
								skippedNeedsReview: 1,
								failed: 0
							},
							applied: [
								{
									rowNumber: 2,
									action: 'CREATE',
									serial: 'SER-NEW-01',
									computerName: 'PC-NEW-01',
									ipAddress: '10.100.1.50',
									ubicacion: 'Sede Administrativa - Piso 5',
									diffs: [],
									warnings: []
								},
								{
									rowNumber: 3,
									action: 'UPDATE',
									serial: 'SNE2E001',
									computerName: 'PC-E2E-001',
									ipAddress: '10.100.1.51',
									ubicacion: 'Sede Principal',
									diffs: [],
									warnings: []
								}
							],
							pendingReview: [
								{
									rowNumber: 4,
									serial: 'To Be Filled By O.E.M.',
									computerName: 'PC-GEN-01',
									ipAddress: '10.100.1.60',
									ubicacion: 'Agencia (001) San Bernardino',
									reasons: ['Serial genérico o vacío requiere revisión manual.'],
									warnings: []
								}
							],
							unresolvedDependencies: [],
							failed: []
						}
					})
					return true
				}
				return handleCommonImportMocks(route, url, method)
			}
		})

		await page.goto('/imports/devices')
		await expect(page.getByRole('tab', { name: 'Importación de Equipos' })).toBeVisible()
		await expect(page.getByRole('tab', { name: 'Diccionario de Alias' })).toBeVisible()

		await page.locator('input[type="file"][accept=".xlsx"]').setInputFiles({
			name: 'inventario-real.xlsx',
			mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			buffer: Buffer.from('dummy-xlsx')
		})

		await page.getByRole('button', { name: 'Analizar archivo (.xlsx)' }).click()

		// Al haber dependencias sin resolver, el wizard avanza automáticamente al Paso 2
		await expect(page.getByText('2. Resolver dependencias de catálogo')).toBeVisible()

		// Volvemos al Paso 1 para verificar resumen Dry-run y abrir Hoja Errores
		await page.getByRole('button', { name: 'Volver' }).click()
		await expect(page.getByText('Hoja: Data')).toBeVisible()
		await page.getByRole('button', { name: /Ver Hoja Errores \(1\)/i }).click()
		await expect(page.getByText('PC-ERR-01')).toBeVisible()
		await page.getByRole('button', { name: 'Cerrar' }).click()

		// Volvemos al Paso 2, seleccionamos la sugerencia y guardamos alias
		await page.getByRole('button', { name: /Resolver dependencias \(1\)/i }).click()
		await expect(page.getByText('Torre BNC Piso 5')).toBeVisible()
		await page
			.getByRole('button', { name: /Sede Administrativa - Piso 5/i })
			.first()
			.click()

		await page.getByRole('button', { name: 'Guardar alias y re-analizar' }).click()
		await expect.poll(() => savedAliasesBody).toMatchObject({
			aliases: [
				{
					entityType: 'LOCATION',
					sourceValue: 'Torre BNC Piso 5',
					targetId: 'loc-sede-5'
				}
			]
		})

		// Al quedar sin dependencias pendientes, el wizard avanza automáticamente al Paso 3
		await expect(page.getByText('3. Confirmar y aplicar cambios')).toBeVisible()

		// La fila NEEDS_REVIEW no debe ser seleccionable
		const reviewRow = page.locator('tr', { hasText: 'PC-GEN-01' })
		await expect(reviewRow.locator('input[type="checkbox"]')).toBeDisabled()

		await page.getByRole('button', { name: /Aplicar importación \(2 filas\)/i }).click()
		const confirmDialog = page.getByRole('dialog', {
			name: 'Confirmar importación masiva de equipos'
		})
		await expect(confirmDialog).toBeVisible()
		await confirmDialog.getByRole('button', { name: 'Sí', exact: true }).click()

		await expect.poll(() => applyCalled).toBe(true)
		await expect(page.getByText('SER-NEW-01')).toBeVisible()
	})

	test('usuario con solo imports:preview no ve alias ni botón de aplicar importación', async ({
		page
	}) => {
		await bootstrapMockSession(page, {
			permissions: PREVIEW_ONLY_PERMISSIONS,
			onApiRequest: async (route, url, method) => {
				if (url.includes('/imports/devices/preview') && method === 'POST') {
					await route.fulfill({ json: createMockPreview(false) })
					return true
				}
				return handleCommonImportMocks(route, url, method)
			}
		})

		await page.goto('/imports/devices')
		await expect(page.getByRole('tab', { name: 'Diccionario de Alias' })).toHaveCount(0)

		await page.locator('input[type="file"][accept=".xlsx"]').setInputFiles({
			name: 'solo-preview.xlsx',
			mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			buffer: Buffer.from('dummy-xlsx')
		})
		await page.getByRole('button', { name: 'Analizar archivo (.xlsx)' }).click()
		await expect(page.getByText('3. Confirmar y aplicar cambios')).toBeVisible()

		await expect(
			page.getByText(/Tienes permiso de vista previa.*imports:apply/i)
		).toBeVisible()
		await expect(page.getByRole('button', { name: /Aplicar importación/i })).toHaveCount(0)
	})
})
