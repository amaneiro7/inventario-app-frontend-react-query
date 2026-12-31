import { type Page, type Route } from '@playwright/test'

export const ALL_E2E_PERMISSIONS: string[] = [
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
	'devices:update',
	'employees:read-list',
	'employees:read',
	'unidades:read-list',
	'unidades:read',
	'manuals:read-list'
]

export interface MockSessionOptions {
	roleId?: string
	userType?: 'STAFF' | 'PORTAL' | 'SYSTEM'
	unidadId?: string | null
	permissions?: string[]
	allowedCategoryIds?: string[] | null
	onApiRequest?: (route: Route, url: string, method: string) => Promise<boolean> | boolean
}

export const DEFAULT_E2E_DEVICE = {
	id: 'dev-1',
	serial: 'SNE2E001',
	activo: 'ACT-900',
	categoryId: '1',
	statusId: '1',
	brandId: '11111111-1111-4111-8111-111111111111',
	modelId: '22222222-2222-4222-8222-222222222222',
	employeeId: null,
	locationId: 'loc-1',
	observation: 'Equipo original E2E',
	stockNumber: '',
	version: 2,
	category: { id: '1', name: 'Computadora', mainCategoryId: '1' },
	status: { id: '1', name: 'En uso' },
	brand: { id: '11111111-1111-4111-8111-111111111111', name: 'Dell' },
	model: { id: '22222222-2222-4222-8222-222222222222', name: 'Latitude 5440', generic: false },
	location: { id: 'loc-1', name: 'Sede Principal', typeOfSiteId: '1' },
	computer: {
		computerName: 'PC-E2E-001',
		processorId: 'proc-1',
		memoryRam: ['8', '8'],
		memoryRamCapacity: 16,
		hardDriveCapacityId: 'hdd-cap-1',
		hardDriveTypeId: 'hdd-type-1',
		operatingSystemId: 'os-1',
		operatingSystemArqId: 'os-arq-1',
		macAddress: 'AA:BB:CC:DD:EE:01',
		ipAddress: '10.0.0.10',
		processor: { id: 'proc-1', name: 'Intel Core i5-1345U' },
		hardDriveCapacity: { id: 'hdd-cap-1', name: '512 GB' },
		hardDriveType: { id: 'hdd-type-1', name: 'NVMe SSD' },
		operatingSystem: { id: 'os-1', name: 'Windows 11 Pro', operatingSystemFamilyId: 'os-fam-1' },
		operatingSystemArq: { id: 'os-arq-1', name: '64-bit' }
	},
	history: []
}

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

export async function bootstrapMockSession(page: Page, options: MockSessionOptions = {}) {
	const roleId = options.roleId ?? '1'
	const userType = options.userType ?? 'STAFF'
	const unidadId = options.unidadId === undefined ? 'uni-1' : options.unidadId
	const permissions = options.permissions ?? ALL_E2E_PERMISSIONS
	const allowedCategoryIds = options.allowedCategoryIds ?? null

	const token = createMockJwt()
	const user = {
		id: 'user-e2e-1',
		userName: 'usuario.e2e',
		employeeId: 'emp-e2e-1',
		roleId,
		userType,
		status: 'ACTIVE',
		role: { id: roleId, name: roleId === '1' ? 'Admin' : userType === 'PORTAL' ? 'Portal' : 'Coordinador' },
		employee: {
			id: 'emp-e2e-1',
			userName: 'usuario.e2e',
			name: 'Usuario',
			lastName: 'E2E',
			unidadId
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
		const method = route.request().method()

		if (options.onApiRequest) {
			const handled = await options.onApiRequest(route, url, method)
			if (handled) {
				return
			}
		}

		if (url.includes('/health')) {
			return route.fulfill({
				json: {
					status: 'ok',
					timestamp: new Date().toISOString(),
					uptimeSeconds: 3600,
					services: {
						postgres: 'ok',
						redis: 'ok',
						rabbitmq: 'ok',
						mongo: 'ok'
					}
				}
			})
		}

		if (url.includes('/auth/me/permissions')) {
			return route.fulfill({
				json: { permissions, allowedCategoryIds, userType }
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
					categoryId: '1',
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

		if (url.includes('/devices/dev-1') && method === 'GET') {
			return route.fulfill({ json: DEFAULT_E2E_DEVICE })
		}

		if (url.includes('/unidades')) {
			return route.fulfill({
				json: {
					data: [
						{
							id: 'uni-1',
							name: 'Soporte Técnico',
							level: 3,
							centroDeCosto: 'CC-100',
							codigoInterno: 'ST-01',
							isUnitActive: true,
							parentId: null,
							cargos: [
								{ id: 'cargo-1', name: 'Jefe de Soporte' },
								{ id: 'cargo-2', name: 'Técnico de Campo' }
							],
							full_chain: { levels: ['Soporte Técnico'], text: 'Soporte Técnico' },
							updatedAt: '2026-12-01T00:00:00.000Z'
						}
					],
					info: { total: 1, page: 1, totalPage: 1 }
				}
			})
		}

		if (url.toLowerCase().includes('/maincategories')) {
			return route.fulfill({
				json: {
					data: [{ id: '1', name: 'Computación' }],
					info: { total: 1, page: 1, totalPage: 1 }
				}
			})
		}

		if (url.includes('/categories')) {
			return route.fulfill({
				json: {
					data: [{ id: '1', name: 'Computadora', mainCategoryId: '1' }],
					info: { total: 1, page: 1, totalPage: 1 }
				}
			})
		}

		if (url.includes('/brands')) {
			return route.fulfill({
				json: {
					data: [{ id: '11111111-1111-4111-8111-111111111111', name: 'Dell' }],
					info: { total: 1, page: 1, totalPage: 1 }
				}
			})
		}

		if (url.includes('/models')) {
			return route.fulfill({
				json: {
					data: [
						{
							id: '22222222-2222-4222-8222-222222222222',
							name: 'Latitude 5440',
							generic: false
						}
					],
					info: { total: 1, page: 1, totalPage: 1 }
				}
			})
		}

		if (url.includes('/status')) {
			return route.fulfill({
				json: {
					data: [{ id: '1', name: 'En uso' }],
					info: { total: 1, page: 1, totalPage: 1 }
				}
			})
		}

		const lowerUrl = url.toLowerCase()

		if (lowerUrl.includes('/locations')) {
			return route.fulfill({
				json: {
					data: [{ id: 'loc-1', name: 'Sede Principal', typeOfSiteId: '1' }],
					info: { total: 1, page: 1, totalPage: 1 }
				}
			})
		}

		if (lowerUrl.includes('/processors')) {
			return route.fulfill({
				json: {
					data: [{ id: 'proc-1', name: 'Intel Core i5-1345U' }],
					info: { total: 1, page: 1, totalPage: 1 }
				}
			})
		}

		if (lowerUrl.includes('/harddrivecapacities')) {
			return route.fulfill({
				json: {
					data: [{ id: 'hdd-cap-1', name: '512 GB' }],
					info: { total: 1, page: 1, totalPage: 1 }
				}
			})
		}

		if (lowerUrl.includes('/harddrivetypes')) {
			return route.fulfill({
				json: {
					data: [{ id: 'hdd-type-1', name: 'NVMe SSD' }],
					info: { total: 1, page: 1, totalPage: 1 }
				}
			})
		}

		if (lowerUrl.includes('/operatingsystemfamilies')) {
			return route.fulfill({
				json: {
					data: [{ id: 'os-fam-1', name: 'Windows' }],
					info: { total: 1, page: 1, totalPage: 1 }
				}
			})
		}

		if (lowerUrl.includes('/operatingsystemarqs')) {
			return route.fulfill({
				json: {
					data: [{ id: 'os-arq-1', name: '64-bit' }],
					info: { total: 1, page: 1, totalPage: 1 }
				}
			})
		}

		if (lowerUrl.includes('/operatingsystems')) {
			return route.fulfill({
				json: {
					data: [
						{
							id: 'os-1',
							name: 'Windows 11 Pro',
							operatingSystemFamilyId: 'os-fam-1'
						}
					],
					info: { total: 1, page: 1, totalPage: 1 }
				}
			})
		}

		if (url.includes('/users')) {
			return route.fulfill({
				json: {
					data: [
						{
							id: 'user-e2e-1',
							userName: 'usuario.e2e',
							employeeId: 'emp-e2e-1',
							roleId,
							employee: {
								id: 'emp-e2e-1',
								name: 'Usuario',
								lastName: 'E2E',
								unidadId
							}
						}
					],
					info: { total: 1, page: 1, totalPage: 1 }
				}
			})
		}

		return route.fulfill({
			json: { data: [], info: { total: 0, page: 1, totalPage: 1 } }
		})
	})
}
