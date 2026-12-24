import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
	useKnownErrorsList,
	useManualsList
} from '@/entities/knowledgeBase/infra/useKnowledgeBaseQueries'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { PERMISSIONS } from '@/shared/config/permissions'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { BasicStatCard } from '@/shared/ui/BasicStatCard'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { WidgetErrorFallback } from '@/shared/ui/ErrorBoundary/WidgetErrorFallback'
import { Icon, type IconName } from '@/shared/ui/icon/Icon'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/Tabs'
import { KnownErrorsPanel } from './KnownErrorsPanel'
import { KnowledgeBaseDashboardPanel } from './KnowledgeBaseDashboardPanel'
import { ManualsPanel } from './ManualsPanel'

export type KbTabId = 'manuals' | 'known-errors' | 'dashboard'

interface KbTabMeta {
	id: KbTabId
	label: string
	icon: IconName
}

const KB_TABS: KbTabMeta[] = [
	{
		id: 'manuals',
		label: 'Manuales',
		icon: 'bookOpen'
	},
	{
		id: 'known-errors',
		label: 'Errores Conocidos',
		icon: 'alertTriangle'
	},
	{
		id: 'dashboard',
		label: 'Resumen',
		icon: 'activity'
	}
]

const renderKbFallback = ({ onReset }: { onReset: () => void }) => (
	<WidgetErrorFallback
		onReset={onReset}
		variant="default"
		message="Ocurrió un error al cargar la Base de Conocimiento."
	/>
)

export function KnowledgeBaseWorkspace() {
	const [searchParams, setSearchParams] = useSearchParams()
	const { hasPermission, isLoadingPermissions } = usePermissionCheck()

	const canReadManuals = hasPermission(PERMISSIONS.MANUALS.READ_LIST)
	const canReadKnownErrors = hasPermission(PERMISSIONS.KNOWN_ERRORS.READ_LIST)

	const permittedTabs = useMemo(
		() =>
			KB_TABS.filter(tab =>
				tab.id === 'manuals' || tab.id === 'dashboard'
					? canReadManuals
					: canReadKnownErrors
			),
		[canReadManuals, canReadKnownErrors]
	)

	const requestedTab = searchParams.get('tab') as KbTabId | null
	const activeTab =
		permittedTabs.find(t => t.id === requestedTab) ?? permittedTabs[0] ?? null

	const manualsSummary = useManualsList({ pageSize: 1 }, canReadManuals)
	const knownErrorsSummary = useKnownErrorsList({ pageSize: 1 }, canReadKnownErrors)

	if (isLoadingPermissions) {
		return (
			<div
				className="bg-card border-border/70 h-64 w-full animate-pulse rounded-2xl border p-6"
				aria-label="Cargando Base de Conocimiento"
			/>
		)
	}

	if (!activeTab) {
		return (
			<Alert variant="warning">
				<Icon name="shieldCheck" aria-hidden="true" className="h-4 w-4" />
				<AlertTitle as="h2">Sin permisos para la Base de Conocimiento</AlertTitle>
				<AlertDescription>
					No tienes permisos habilitados para consultar manuales ni errores conocidos.
				</AlertDescription>
			</Alert>
		)
	}

	return (
		<ErrorBoundary fallback={renderKbFallback}>
			<div className="space-y-4">
				<section data-tour="kb-kpis" aria-label="Indicadores de base de conocimiento">
					<h2 className="sr-only">Indicadores de base de conocimiento</h2>
					<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
						{canReadManuals && (
							<BasicStatCard
								title="Manuales y guías"
								value={manualsSummary.data?.info?.total ?? 0}
								desc="Documentación técnica y procedimientos"
								loading={manualsSummary.isLoading}
								icon={
									<Icon
										name="bookOpen"
										aria-hidden="true"
										className="text-azul dark:text-azul-300 h-4 w-4"
									/>
								}
							/>
						)}
						{canReadKnownErrors && (
							<BasicStatCard
								title="Errores conocidos"
								value={knownErrorsSummary.data?.info?.total ?? 0}
								desc="Fallas documentadas con resolución verificada"
								loading={knownErrorsSummary.isLoading}
								icon={
									<Icon
										name="alertTriangle"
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
						data-tour="kb-tabs"
						aria-label="Secciones de base de conocimiento"
						className="flex h-auto w-full flex-wrap justify-start gap-1"
					>
						{permittedTabs.map(tab => (
							<TabsTrigger key={tab.id} value={tab.id} className="gap-1.5">
								<Icon name={tab.icon} aria-hidden="true" className="h-3.5 w-3.5" />
								<span>{tab.label}</span>
							</TabsTrigger>
						))}
					</TabsList>

					{canReadManuals && (
						<TabsContent value="manuals" className="mt-0">
							{activeTab.id === 'manuals' && (
								<ManualsPanel
									canCreate={hasPermission(PERMISSIONS.MANUALS.CREATE)}
									canUpdate={hasPermission(PERMISSIONS.MANUALS.UPDATE)}
									canPublish={hasPermission(PERMISSIONS.MANUALS.PUBLISH)}
									canDelete={hasPermission(PERMISSIONS.MANUALS.DELETE)}
									canDownload={hasPermission(PERMISSIONS.MANUALS.DOWNLOAD)}
								/>
							)}
						</TabsContent>
					)}

					{canReadKnownErrors && (
						<TabsContent value="known-errors" className="mt-0">
							{activeTab.id === 'known-errors' && (
								<KnownErrorsPanel
									canCreate={hasPermission(PERMISSIONS.KNOWN_ERRORS.CREATE)}
									canUpdate={hasPermission(PERMISSIONS.KNOWN_ERRORS.UPDATE)}
									canVerify={hasPermission(PERMISSIONS.KNOWN_ERRORS.VERIFY)}
									canDelete={hasPermission(PERMISSIONS.KNOWN_ERRORS.DELETE)}
								/>
							)}
						</TabsContent>
					)}

					{canReadManuals && (
						<TabsContent value="dashboard" className="mt-0">
							{activeTab.id === 'dashboard' && <KnowledgeBaseDashboardPanel />}
						</TabsContent>
					)}
				</Tabs>
			</div>
		</ErrorBoundary>
	)
}
