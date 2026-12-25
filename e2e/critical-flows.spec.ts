import { expect, test, type Page } from '@playwright/test'

const ALL_PERMISSIONS = [
	'todos:read-list',
	'todos:read',
	'todos:create',
	'todos:create-team',
	'todos:create-bulk',
	'todos:assign',
	'todos:claim',
	'todos:update',
	'software:read-list',
	'software:read',
	'software-licenses:read-list',
	'software-assignments:read-list',
	'software-profiles:read-list',
	'software-profiles:read',
	'software-profiles:create',
	'software-profiles:apply',
	'devices:read-list',
	'devices:read',
	'manuals:read-list'
]

function createMockJwt(): string {
	const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url')
	const payload = Buffer.from(
		JSON.stringify({
			sub: 'user-e2e-1',
			exp: Math.floor(Date.now() / 1000) + 3600
		})
	).toString('base64url')
	return `${header}.${payload}.sig`
}

async function bootstrapAuthenticatedSession(page: Page) {
	const token = createMockJwt()
	const user = {
		id: 'user-e2e-1',
		userName: 'admin.e2e',
		employeeId: 'emp-e2e-1',
		roleId: '1',
		status: 'ACTIVE',
		role: { id: '1', name: 'Admin' },
		employee: {
			id: 'emp-e2e-1',
			userName: 'admin.e2e',
			name: 'Admin',
			lastName: 'E2E',
			unidadId: 'uni-1'
		}
	}

	await page.addInitScript(
		({ jwt, cachedUser }) => {
			window.localStorage.setItem('jwt', JSON.stringify(jwt))
			window.localStorage.setItem('user', JSON.stringify(cachedUser))
		},
		{ jwt: token, cachedUser: user }
	)

	await page.route('**/api/v1/**', async route => {
		const url = route.request().url()

		if (url.includes('/auth/me/permissions')) {
			return route.fulfill({
				json: { permissions: ALL_PERMISSIONS, allowedCategoryIds: null }
			})
		}

		if (url.includes('/todos/batches')) {
			return route.fulfill({
				json: { data: [], info: { total: 0, page: 1, totalPage: 1 } }
			})
		}

		if (url.includes('/todos')) {
			return route.fulfill({
				json: {
					data: [
						{
							id: 'todo-e2e-1',
							title: 'Actualizar agente de inventario',
							description: null,
							parentId: null,
							status: 'pendiente',
							visibility: 'equipo',
							priority: 'HIGH',
							dueDate: '2026-12-30',
							unidadId: 'uni-1',
							unidad: { id: 'uni-1', name: 'Soporte Técnico' },
							assignedTo: null,
							assignedUser: null,
							deviceId: 'dev-1',
							locationId: null,
							employeeId: null,
							version: 1
						}
					],
					info: { total: 1, page: 1, totalPage: 1 }
				}
			})
		}

		if (url.includes('/software-profiles/devices/dev-1/compliance')) {
			return route.fulfill({
				json: {
					deviceId: 'dev-1',
					cargoId: null,
					categoryId: 'cat-1',
					isCompliant: true,
					applicableProfiles: [],
					missingRequired: [],
					missingOptional: [],
					extraAssigned: []
				}
			})
		}

		if (url.includes('/software-profiles')) {
			return route.fulfill({
				json: {
					data: [
						{
							id: 'prof-1',
							name: 'Perfil Base Estándar',
							description: 'Aplicaciones obligatorias corporativas',
							isBaseDefault: true,
							isActive: true,
							version: 1,
							items: [],
							cargos: [],
							categories: []
						}
					],
					info: { total: 1, page: 1, totalPage: 1 }
				}
			})
		}

		if (url.includes('/devices/dev-1')) {
			return route.fulfill({
				json: {
					id: 'dev-1',
					serial: 'SN-E2E-001',
					activo: 'ACT-900',
					categoryId: 'cat-1',
					statusId: '1',
					brandId: 'brand-1',
					modelId: 'model-1',
					employeeId: null,
					locationId: null,
					observation: '',
					stockNumber: '',
					category: { id: 'cat-1', name: 'Laptop' },
					status: { id: '1', name: 'En uso' },
					brand: { id: 'brand-1', name: 'Dell' },
					model: { id: 'model-1', name: 'Latitude 5440' },
					history: []
				}
			})
		}

		if (url.includes('/unidades')) {
			return route.fulfill({
				json: {
					data: [{ id: 'uni-1', name: 'Soporte Técnico', parentId: null }],
					info: { total: 1, page: 1, totalPage: 1 }
				}
			})
		}

		return route.fulfill({
			json: { data: [], info: { total: 0, page: 1, totalPage: 1 } }
		})
	})
}

test.describe('Flujos críticos de Inventario', () => {
	test.beforeEach(async ({ page }) => {
		await bootstrapAuthenticatedSession(page)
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
