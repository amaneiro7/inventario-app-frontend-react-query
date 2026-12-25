import { expect, test } from '@playwright/test'
import { bootstrapMockSession } from './helpers/mockSession'

test.describe('To-Do (cola de equipo, alcance de unidad y errores 403 en Excel)', () => {
	test('permite tomar una tarea de cola de equipo enviando startImmediately: true', async ({
		page
	}) => {
		let claimBody: unknown = null

		await bootstrapMockSession(page, {
			onApiRequest: async (route, url, method) => {
				if (url.includes('/todos/todo-e2e-1/claim') && method === 'PATCH') {
					claimBody = route.request().postDataJSON()
					await route.fulfill({
						json: {
							message: 'Tarea tomada correctamente.',
							data: { id: 'todo-e2e-1', assignedTo: 'user-e2e-1', status: 'en_progreso' }
						}
					})
					return true
				}
				return false
			}
		})

		await page.goto('/todos')
		await page.getByRole('button', { name: 'Tomar tarea' }).click()
		await expect.poll(() => claimBody).toEqual({ startImmediately: true })
	})

	test('usuario no-admin sin unidad ve aviso y límite 0 / 300 en Lote Masivo', async ({
		page
	}) => {
		await bootstrapMockSession(page, {
			roleId: '2',
			unidadId: null
		})

		await page.goto('/todos')
		await page.getByRole('button', { name: 'Lote masivo' }).click()
		await expect(page.getByText('Sin unidad organizacional asignada')).toBeVisible()
		await expect(page.getByText('Equipos seleccionados (0 / 300)')).toBeVisible()
	})

	test('muestra error 403 claro al rechazar un archivo Excel por política ABAC', async ({
		page
	}) => {
		await bootstrapMockSession(page, {
			onApiRequest: async (route, url, method) => {
				if (url.includes('/todos/bulk') && method === 'POST') {
					await route.fulfill({
						status: 403,
						json: {
							status: 'error',
							statusCode: 403,
							message: 'El archivo contiene un equipo fuera de tus categorías permitidas.'
						}
					})
					return true
				}
				return false
			}
		})

		await page.goto('/todos')
		await page.getByRole('button', { name: 'Lote masivo' }).click()
		await page.getByRole('button', { name: 'Importar desde Excel (.xlsx)' }).click()

		await page.locator('#todo-bulk-batch-name').fill('Lote Prueba ABAC')
		await page.getByRole('combobox', { name: /Unidad de equipo/i }).click()
		await page.getByRole('option', { name: 'Soporte Técnico' }).click()
		await page.locator('#todo-bulk-excel-file').setInputFiles({
			name: 'lote-prueba.xlsx',
			mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			buffer: Buffer.from('dummy-xlsx-content')
		})

		await page.getByRole('button', { name: 'Generar lote' }).click()
		await expect(
			page.getByText('Validación ABAC o de alcance rechazada en Excel (403)')
		).toBeVisible()
		await expect(
			page
				.getByRole('alert')
				.getByText('El archivo contiene un equipo fuera de tus categorías permitidas.')
		).toBeVisible()
	})
})
