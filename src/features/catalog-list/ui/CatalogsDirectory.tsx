import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { WidgetErrorFallback } from '@/shared/ui/ErrorBoundary/WidgetErrorFallback'
import { Icon } from '@/shared/ui/icon/Icon'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/Tabs'
import { getPermittedCatalogTabs, resolveActiveCatalogTab } from '../model/catalogConfig'
import { renderCatalogTabPanel } from './CatalogTabPanels'

const renderDirectoryFallback = ({ onReset }: { onReset: () => void }) => (
	<WidgetErrorFallback
		onReset={onReset}
		variant="default"
		message="Ocurrió un error al cargar el directorio de catálogos."
	/>
)

function createTabErrorFallback(label: string) {
	return ({ onReset }: { onReset: () => void }) => (
		<WidgetErrorFallback
			onReset={onReset}
			message={`No se pudo cargar el catálogo de ${label}.`}
		/>
	)
}

export function CatalogsDirectory() {
	const [searchParams, setSearchParams] = useSearchParams()
	const { hasPermission, isLoadingPermissions } = usePermissionCheck()

	const permittedTabs = useMemo(
		() => getPermittedCatalogTabs(hasPermission),
		[hasPermission]
	)

	const activeTab = useMemo(
		() => resolveActiveCatalogTab(searchParams.get('tab'), permittedTabs),
		[searchParams, permittedTabs]
	)

	const handleTabChange = (nextTab: string) => {
		setSearchParams({ tab: nextTab })
	}

	if (isLoadingPermissions) {
		return (
			<div
				className="bg-card border-border/70 h-64 w-full animate-pulse rounded-2xl border p-6"
				aria-label="Cargando catálogos disponibles"
			/>
		)
	}

	if (!activeTab) {
		return (
			<Alert variant="warning">
				<Icon name="shieldCheck" aria-hidden="true" className="h-4 w-4" />
				<AlertTitle as="h2">Sin permisos para consultar catálogos</AlertTitle>
				<AlertDescription>
					Tu perfil no tiene permisos de lectura habilitados para los catálogos maestros.
					Solicita acceso al administrador del sistema si necesitas consultarlos.
				</AlertDescription>
			</Alert>
		)
	}

	return (
		<ErrorBoundary fallback={renderDirectoryFallback}>
			<Tabs
				value={activeTab.id}
				onValueChange={handleTabChange}
				className="w-full space-y-4"
			>
				<TabsList
					data-tour="catalogs-tabs"
					aria-label="Catálogos del sistema"
					className="flex h-auto w-full flex-wrap justify-start gap-1"
				>
					{permittedTabs.map(tab => (
						<TabsTrigger
							key={tab.id}
							value={tab.id}
							className="gap-1.5"
						>
							<Icon name={tab.icon} aria-hidden="true" className="h-3.5 w-3.5" />
							<span>{tab.label}</span>
						</TabsTrigger>
					))}
				</TabsList>

				{permittedTabs.map(tab => (
					<TabsContent key={tab.id} value={tab.id} className="mt-0">
						{tab.id === activeTab.id && (
							<ErrorBoundary fallback={createTabErrorFallback(tab.label)}>
								{renderCatalogTabPanel({
									tab,
									canCreate: hasPermission(tab.createPermission),
									canEdit: hasPermission(tab.readPermission)
								})}
							</ErrorBoundary>
						)}
					</TabsContent>
				))}
			</Tabs>
		</ErrorBoundary>
	)
}
