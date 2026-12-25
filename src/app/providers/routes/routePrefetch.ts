const prefetchedPaths = new Set<string>()

type ChunkLoader = () => Promise<unknown>

const EXACT_ROUTE_LOADERS: Record<string, ChunkLoader[]> = {
	'/': [() => import('@/pages/Home')],
	'/profile': [() => import('@/pages/Profile')],
	'/settings': [() => import('@/pages/Settings')],
	'/support-formats': [() => import('@/pages/SupportFormats')],
	'/tickets': [() => import('@/pages/Tickets')],
	'/audit': [() => import('@/pages/InventoryAudit')],
	'/explorer/locations': [() => import('@/pages/LocationExplorer')],
	'/organization': [() => import('@/pages/OrganizationChart')],
	'/todos': [() => import('@/pages/Todos')],
	'/software': [() => import('@/pages/SoftwareManagement')],
	'/knowledge-base': [() => import('@/pages/KnowledgeBase')],
	'/payment-schedules': [() => import('@/pages/PaymentSchedules')],
	'/employee-signature': [() => import('@/pages/EmployeeSignature')],
	'/list': [
		() => import('./ListRoutes'),
		() => import('@/app/layouts/ListWrapper'),
		() => import('@/pages/List')
	],
	'/list/usuarios': [() => import('@/pages/ListEmployee')],
	'/list/computer': [() => import('@/pages/ListComputer')],
	'/list/monitor': [() => import('@/pages/ListMonitor')],
	'/list/printer': [() => import('@/pages/ListPrinter')],
	'/list/finantialprinter': [() => import('@/pages/ListFinantialPrinter')],
	'/list/parts': [() => import('@/pages/ListParts')],
	'/list/model': [() => import('@/pages/ListModel')],
	'/list/location': [() => import('@/pages/ListSite')],
	'/list/history': [() => import('@/pages/ListHistory')],
	'/list/shipment': [() => import('@/pages/ListShipment')],
	'/list/access-control': [() => import('@/pages/ListAccessControl')],
	'/list/migration-rules': [() => import('@/pages/ListMigrationRules')],
	'/list/catalogs': [() => import('@/pages/ListCatalogs')],
	'/form': [
		() => import('./FormRoutes'),
		() => import('@/app/layouts/FormWrapper'),
		() => import('@/pages/Form')
	],
	'/form/device/add': [() => import('@/pages/FormDevice')],
	'/form/employee/add': [() => import('@/pages/FormEmployee')],
	'/form/model/add': [() => import('@/pages/FormModel')],
	'/form/location/add': [() => import('@/pages/FormLocation')],
	'/form/shipment/add': [() => import('@/pages/FormShipment')],
	'/form/brand/add': [() => import('@/pages/FormBrand')],
	'/form/processor/add': [() => import('@/pages/FormProcessor')],
	'/form/operating-system/add': [() => import('@/pages/FormOperatingSystem')],
	'/form/software-profile/add': [() => import('@/pages/FormSoftwareProfile')],
	'/form/manual/add': [() => import('@/pages/FormManual')],
	'/form/known-error/add': [() => import('@/pages/FormKnownError')],
	'/form/migration-rules/add': [() => import('@/pages/FormMigrationRule')],
	'/form/access-policy/add': [() => import('@/pages/FormAccessPolicy')],
	'/form/permission/add': [() => import('@/pages/FormPermission')],
	'/form/permission-groups/add': [() => import('@/pages/FormPermissionGroup')],
	'/form/cargo/add': [() => import('@/pages/FormCargo')],
	'/form/unidad/add': [() => import('@/pages/FormUnidad')],
	'/form/region/add': [() => import('@/pages/FormRegion')],
	'/form/city/add': [() => import('@/pages/FormCity')],
	'/form/site/add': [() => import('@/pages/FormSite')],
	'/form/isp-link/add': [() => import('@/pages/FormISPLink')],
	'/monitoring': [
		() => import('./MonitoringRoutes'),
		() => import('@/app/layouts/MonitoringWrapper'),
		() => import('@/pages/Monitoring')
	],
	'/monitoring/device': [() => import('@/pages/MonitoringDevice')],
	'/monitoring/location': [() => import('@/pages/MonitoringLocation')],
	'/monitoring/agencymap': [() => import('@/pages/MonitoringAgencyMapChart')],
	'/monitoring/administrativesitemap': [() => import('@/pages/MonitoringSiteMapChart')],
	'/dashboard': [
		() => import('./DashboardRoutes'),
		() => import('@/app/layouts/DashBoardWrapper'),
		() => import('@/pages/Dashboard')
	],
	'/dashboard/computer': [() => import('@/pages/DashboardComputer')],
	'/dashboard/evaluationhardware': [() => import('@/pages/DashboardDeviceEvaluationHardware')],
	'/user-management': [
		() => import('./UserManagementRoutes'),
		() => import('@/pages/UserManagement')
	],
	'/user-management/register': [() => import('@/pages/UserManagementRegister')]
}

const GROUP_PREFIX_LOADERS: Array<[string, ChunkLoader[]]> = [
	['/list', [() => import('./ListRoutes'), () => import('@/app/layouts/ListWrapper')]],
	['/form', [() => import('./FormRoutes'), () => import('@/app/layouts/FormWrapper')]],
	[
		'/monitoring',
		[() => import('./MonitoringRoutes'), () => import('@/app/layouts/MonitoringWrapper')]
	],
	[
		'/dashboard',
		[() => import('./DashboardRoutes'), () => import('@/app/layouts/DashBoardWrapper')]
	],
	['/user-management', [() => import('./UserManagementRoutes')]],
	['/device/', [() => import('@/pages/DeviceDetail')]],
	['/employee/', [() => import('@/pages/EmployeeDetail')]],
	['/location/', [() => import('@/pages/LocationDetail')]]
]

/**
 * Precarga en segundo plano los chunks de ruta y layout correspondientes a una ruta
 * cuando el usuario sitúa el cursor o enfoca un enlace de navegación.
 */
export function prefetchRoute(rawPath: string): void {
	if (typeof window === 'undefined' || !rawPath) return

	const pathname = rawPath.split('?')[0].split('#')[0]
	if (!pathname || prefetchedPaths.has(pathname)) return
	prefetchedPaths.add(pathname)

	const loaders: ChunkLoader[] = []

	for (const [prefix, prefixLoaders] of GROUP_PREFIX_LOADERS) {
		if (pathname === prefix || pathname.startsWith(prefix)) {
			loaders.push(...prefixLoaders)
		}
	}

	const exactLoaders = EXACT_ROUTE_LOADERS[pathname]
	if (exactLoaders) {
		loaders.push(...exactLoaders)
	}

	for (const load of loaders) {
		void Promise.resolve(load()).catch(() => {
			prefetchedPaths.delete(pathname)
		})
	}
}
