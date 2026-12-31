import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
	useSoftwareAssignmentsList,
	useSoftwareLicensesList,
	useSoftwareList
} from '@/entities/software/infra/useSoftwareQueries'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { PERMISSIONS } from '@/shared/config/permissions'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { BasicStatCard } from '@/shared/ui/BasicStatCard'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { WidgetErrorFallback } from '@/shared/ui/ErrorBoundary/WidgetErrorFallback'
import { Icon, type IconName } from '@/shared/ui/icon/Icon'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/Tabs'
import { PendingAntivirusPanel } from './PendingAntivirusPanel'
import { SoftwareAssignmentsPanel } from './SoftwareAssignmentsPanel'
import { SoftwareCatalogPanel } from './SoftwareCatalogPanel'
import { SoftwareDashboardPanel } from './SoftwareDashboardPanel'
import { SoftwareLicensesPanel } from './SoftwareLicensesPanel'
import { SoftwareProfilesPanel } from './SoftwareProfilesPanel'

export type SoftwareTabId =
	| 'catalog'
	| 'licenses'
	| 'assignments'
	| 'pending-antivirus'
	| 'profiles'
	| 'dashboard'

interface SoftwareTabMeta {
	id: SoftwareTabId
	label: string
	icon: IconName
	permission: string
}

const SOFTWARE_TABS: SoftwareTabMeta[] = [
	{
		id: 'catalog',
		label: 'Catálogo de Software',
		icon: 'layers',
		permission: PERMISSIONS.SOFTWARE.READ_LIST
	},
	{
		id: 'licenses',
		label: 'Licencias',
		icon: 'keyRound',
		permission: PERMISSIONS.SOFTWARE_LICENSES.READ_LIST
	},
	{
		id: 'assignments',
		label: 'Asignaciones',
		icon: 'laptopMinimalCheck',
		permission: PERMISSIONS.SOFTWARE_ASSIGNMENTS.READ_LIST
	},
	{
		id: 'pending-antivirus',
		label: 'Pendientes de Antivirus',
		icon: 'shieldAlert',
		permission: PERMISSIONS.SOFTWARE_ASSIGNMENTS.READ_LIST
	},
	{
		id: 'profiles',
		label: 'Perfiles Estándar',
		icon: 'package',
		permission: PERMISSIONS.SOFTWARE_PROFILES.READ_LIST
	},
	{
		id: 'dashboard',
		label: 'Resumen',
		icon: 'activity',
		permission: PERMISSIONS.SOFTWARE.READ_LIST
	}
]

const renderSoftwareFallback = ({ onReset }: { onReset: () => void }) => (
	<WidgetErrorFallback
		onReset={onReset}
		variant="default"
		message="Ocurrió un error al cargar el módulo de software."
	/>
)

export function SoftwareWorkspace() {
	const [searchParams, setSearchParams] = useSearchParams()
	const { hasPermission, isLoadingPermissions } = usePermissionCheck()

	const canReadCatalog = hasPermission(PERMISSIONS.SOFTWARE.READ_LIST)
	const canReadLicenses = hasPermission(PERMISSIONS.SOFTWARE_LICENSES.READ_LIST)
	const canReadAssignments = hasPermission(PERMISSIONS.SOFTWARE_ASSIGNMENTS.READ_LIST)
	const canReadProfiles = hasPermission(PERMISSIONS.SOFTWARE_PROFILES.READ_LIST)

	const permittedTabs = useMemo(
		() =>
			SOFTWARE_TABS.filter(tab => {
				if (tab.id === 'catalog' || tab.id === 'dashboard') return canReadCatalog
				if (tab.id === 'licenses') return canReadLicenses
				if (tab.id === 'profiles') return canReadProfiles
				return canReadAssignments
			}),
		[canReadCatalog, canReadLicenses, canReadAssignments, canReadProfiles]
	)

	const requestedTab = searchParams.get('tab') as SoftwareTabId | null
	const activeTab =
		permittedTabs.find(t => t.id === requestedTab) ?? permittedTabs[0] ?? null

	const catalogSummary = useSoftwareList({ pageSize: 1 }, canReadCatalog)
	const licensesSummary = useSoftwareLicensesList({ pageSize: 1 }, canReadLicenses)
	const assignmentsSummary = useSoftwareAssignmentsList({ pageSize: 1 }, canReadAssignments)

	if (isLoadingPermissions) {
		return (
			<div
				className="bg-card border-border/70 h-64 w-full animate-pulse rounded-2xl border p-6"
				aria-label="Cargando módulo de software"
			/>
		)
	}

	if (!activeTab) {
		return (
			<Alert variant="warning">
				<Icon name="shieldCheck" aria-hidden="true" className="h-4 w-4" />
				<AlertTitle as="h2">Sin permisos para el módulo de Software</AlertTitle>
				<AlertDescription>
					No tienes permisos habilitados para consultar el catálogo de software, licencias
					o asignaciones.
				</AlertDescription>
			</Alert>
		)
	}

	return (
		<ErrorBoundary fallback={renderSoftwareFallback}>
			<div className="space-y-4">
				<section data-tour="software-kpis" aria-label="Indicadores de software">
					<h2 className="sr-only">Indicadores generales de software</h2>
					<div className="grid grid-cols-1 gap-4 md:grid-cols-3">
					{canReadCatalog && (
						<BasicStatCard
							title="Aplicaciones en catálogo"
							value={catalogSummary.data?.info?.total ?? 0}
							desc="Software corporativo registrado"
							loading={catalogSummary.isLoading}
							icon={
								<Icon
									name="layers"
									aria-hidden="true"
									className="text-azul dark:text-azul-300 h-4 w-4"
								/>
							}
						/>
					)}
					{canReadLicenses && (
						<BasicStatCard
							title="Licencias registradas"
							value={licensesSummary.data?.info?.total ?? 0}
							desc="Contratos y claves controladas"
							loading={licensesSummary.isLoading}
							icon={
								<Icon
									name="keyRound"
									aria-hidden="true"
									className="text-emerald-600 dark:text-emerald-400 h-4 w-4"
								/>
							}
						/>
					)}
					{canReadAssignments && (
						<BasicStatCard
							title="Asignaciones totales"
							value={assignmentsSummary.data?.info?.total ?? 0}
							desc="Equipos y usuarios vinculados"
							loading={assignmentsSummary.isLoading}
							icon={
								<Icon
									name="laptopMinimalCheck"
									aria-hidden="true"
									className="text-amber-600 dark:text-amber-400 h-4 w-4"
								/>
							}
						/>
					)}
					</div>
				</section>

				<Tabs
					value={activeTab.id}
					onValueChange={next => setSearchParams({ tab: next })}
					className="w-full space-y-4"
				>
					<TabsList
						data-tour="software-tabs"
						aria-label="Secciones de gestión de software"
						className="flex h-auto w-full flex-wrap justify-start gap-1"
					>
						{permittedTabs.map(tab => (
							<TabsTrigger key={tab.id} value={tab.id} className="gap-1.5">
								<Icon name={tab.icon} aria-hidden="true" className="h-3.5 w-3.5" />
								<span>{tab.label}</span>
							</TabsTrigger>
						))}
					</TabsList>

					{canReadCatalog && (
						<TabsContent value="catalog" className="mt-0">
							{activeTab.id === 'catalog' && (
								<SoftwareCatalogPanel
									canCreate={hasPermission(PERMISSIONS.SOFTWARE.CREATE)}
									canUpdate={hasPermission(PERMISSIONS.SOFTWARE.UPDATE)}
									canDelete={hasPermission(PERMISSIONS.SOFTWARE.DELETE)}
								/>
							)}
						</TabsContent>
					)}

					{canReadLicenses && (
						<TabsContent value="licenses" className="mt-0">
							{activeTab.id === 'licenses' && (
								<SoftwareLicensesPanel
									canCreate={hasPermission(PERMISSIONS.SOFTWARE_LICENSES.CREATE)}
									canUpdate={hasPermission(PERMISSIONS.SOFTWARE_LICENSES.UPDATE)}
									canDelete={hasPermission(PERMISSIONS.SOFTWARE_LICENSES.DELETE)}
								/>
							)}
						</TabsContent>
					)}

					{canReadAssignments && (
						<TabsContent value="assignments" className="mt-0">
							{activeTab.id === 'assignments' && (
								<SoftwareAssignmentsPanel
									canAssign={hasPermission(
										PERMISSIONS.SOFTWARE_ASSIGNMENTS.ASSIGN
									)}
									canUnassign={hasPermission(
										PERMISSIONS.SOFTWARE_ASSIGNMENTS.UNASSIGN
									)}
								/>
							)}
						</TabsContent>
					)}

					{canReadAssignments && (
						<TabsContent value="pending-antivirus" className="mt-0">
							{activeTab.id === 'pending-antivirus' && (
								<PendingAntivirusPanel
									canAssign={hasPermission(
										PERMISSIONS.SOFTWARE_ASSIGNMENTS.ASSIGN
									)}
								/>
							)}
						</TabsContent>
					)}

					{canReadProfiles && (
						<TabsContent value="profiles" className="mt-0">
							{activeTab.id === 'profiles' && (
								<SoftwareProfilesPanel
									canCreate={hasPermission(PERMISSIONS.SOFTWARE_PROFILES.CREATE)}
									canUpdate={hasPermission(PERMISSIONS.SOFTWARE_PROFILES.UPDATE)}
									canDelete={hasPermission(PERMISSIONS.SOFTWARE_PROFILES.DELETE)}
									canApply={hasPermission(PERMISSIONS.SOFTWARE_PROFILES.APPLY)}
								/>
							)}
						</TabsContent>
					)}

					{canReadCatalog && (
						<TabsContent value="dashboard" className="mt-0">
							{activeTab.id === 'dashboard' && <SoftwareDashboardPanel />}
						</TabsContent>
					)}
				</Tabs>
			</div>
		</ErrorBoundary>
	)
}
