import { expect, test } from '@playwright/test'
import { bootstrapMockSession } from './helpers/mockSession'

test.describe('Flujos críticos de Inventario', () => {
	test.beforeEach(async ({ page }) => {
		await bootstrapMockSession(page)
	})

	test('To-Do lista tareas y abre el modal de Lote Masivo con límite 0 / 300', async ({
		page
	}) => {
		await page.goto('/todos')
		await expect(page.getByText('Actualizar agente de inventario')).toBeVisible()
		await page.getByRole('button', { name: 'Lote masivo' }).click()
		await expect(page.getByText('Equipos seleccionados (0 / 300)')).toBeVisible()
	})

	test('Software muestra la pestaña de Perfiles Estándar', async ({ page }) => {
		await page.goto('/software?tab=profiles')
		await expect(page.getByText('Perfil Base Estándar')).toBeVisible()
	})

	test('Ficha de Equipo renderiza tareas contextuales vinculadas', async ({ page }) => {
		await page.goto('/device/dev-1')
		await expect(page.getByText('Tareas vinculadas al equipo (1)')).toBeVisible()
		await expect(page.getByText('Actualizar agente de inventario')).toBeVisible()
	})
})
