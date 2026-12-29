import { lazy, Suspense } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/Tabs'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { TableSkeleton } from '@/widgets/tables/TableSkeleton'
import { AccessPolicyList } from '@/entities/accessControl/accessPolicy/infra/ui/AccessPolicyList';


const PermissionList = lazy(() =>
	import('@/entities/accessControl/permission/infra/ui/PermissionList').then(m => ({
		default: m.PermissionList
	}))
)
const PermissionGroupList = lazy(() =>
	import('@/entities/accessControl/permissionGroup/infra/ui/PermissionGroupList').then(m => ({
		default: m.PermissionGroupList
	}))
)
export default function ListAccessControl() {
	const [searchParams, setSearchParams] = useSearchParams()
	const activeTab = searchParams.get('tab') || 'policies'

	const handleTabChange = (newTab: string) => {
		// Al cambiar de pestaña, solo conservamos el parámetro 'tab'
		// y eliminamos todos los demás (filtros, página, etc.).
		setSearchParams({ tab: newTab })
	}

	return (
		<>
			<ErrorBoundary
				fallbackMessage="Error al cargar los filtros."
				fallbackVariant="default"
			>
				<Tabs
					value={activeTab}
					onValueChange={handleTabChange}
					className="w-full space-y-4"
				>
					<TabsList className="w-fit max-w-full justify-start">
						<TabsTrigger value="policies">Políticas de acceso</TabsTrigger>
						<TabsTrigger value="groups">Grupo de permisos</TabsTrigger>
						<TabsTrigger value="permissions">Permisos</TabsTrigger>
					</TabsList>
					<TabsContent value="policies" className="space-y-4">
						<ErrorBoundary
							fallbackMessage="No se pudieron cargar las políticas de acceso."
						>

							<AccessPolicyList />

						</ErrorBoundary>
					</TabsContent>
					<TabsContent value="groups" className="space-y-4">
						<ErrorBoundary
							fallbackMessage="No se pudieron cargar los grupos de permisos."
						>
							<Suspense fallback={<TableSkeleton />}>
								<PermissionGroupList />
							</Suspense>
						</ErrorBoundary>
					</TabsContent>
					<TabsContent value="permissions" className="space-y-4">
						<ErrorBoundary
							fallbackMessage="No se pudieron cargar los permisos."
						>
							<Suspense fallback={<TableSkeleton />}>
								<PermissionList />
							</Suspense>
						</ErrorBoundary>
					</TabsContent>
				</Tabs>
			</ErrorBoundary>
		</>
	)
}
