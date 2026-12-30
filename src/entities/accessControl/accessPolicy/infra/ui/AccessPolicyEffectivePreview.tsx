import { memo, useMemo, useState } from 'react'
import { ChevronDown, Eye } from 'lucide-react'
import { canAccessNavItem, glpiNavigationGroups } from '@/app/providers/routes/navigation'
import { useGetAllPermissionGroups } from '@/entities/accessControl/permissionGroup/infra/hooks/useGetAllPermissionGroup'
import { type Permission } from '@/shared/config/permissions'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/Badge'

interface AccessPolicyEffectivePreviewProps {
	permissionGroupIds: string[]
	allowedCategoryIds?: string[] | null
}

/**
 * Muestra una vista previa en vivo de los módulos y rutas del menú lateral
 * que desbloqueará una política de acceso según los grupos seleccionados.
 */
export const AccessPolicyEffectivePreview = memo(
	({ permissionGroupIds, allowedCategoryIds }: AccessPolicyEffectivePreviewProps) => {
		const [isOpen, setIsOpen] = useState(true)
		const { data: allGroupsResponse, isLoading } = useGetAllPermissionGroups({ pageSize: 200 })

		const effectivePermissions = useMemo(() => {
			const groupSet = new Set(permissionGroupIds)
			const perms = new Set<string>()
			for (const group of allGroupsResponse?.data ?? []) {
				if (!groupSet.has(group.id)) continue
				for (const perm of group.permissions ?? []) {
					if (perm?.name) perms.add(perm.name)
				}
			}
			return perms
		}, [allGroupsResponse?.data, permissionGroupIds])

		const unlockedGroups = useMemo(() => {
			if (effectivePermissions.size === 0) return []
			const hasPermission = (permission?: Permission) =>
				!permission || effectivePermissions.has(permission)

			return glpiNavigationGroups
				.map(group => ({
					id: group.id,
					label: group.label,
					items: group.navs.filter(item =>
						canAccessNavItem(item, hasPermission, allowedCategoryIds)
					)
				}))
				.filter(group => group.items.length > 0)
		}, [effectivePermissions, allowedCategoryIds])

		const hasCategoryRestriction =
			Array.isArray(allowedCategoryIds) && allowedCategoryIds.length > 0

		return (
			<section className="border-border bg-muted/20 overflow-hidden rounded-xl border">
				<button
					type="button"
					aria-expanded={isOpen}
					onClick={() => setIsOpen(prev => !prev)}
					className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-2 px-4 py-3 text-left"
				>
					<span className="text-foreground inline-flex items-center gap-2 text-sm font-semibold">
						<Eye className="text-azul dark:text-azul-300 h-4 w-4" aria-hidden="true" />
						Vista previa de acceso efectivo
					</span>
					<div className="flex flex-wrap items-center gap-2">
						<Badge variant="info-soft" size="sm">
							{effectivePermissions.size} permiso(s) efectivo(s)
						</Badge>
						<Badge
							variant={hasCategoryRestriction ? 'warning-soft' : 'neutral'}
							size="sm"
						>
							{hasCategoryRestriction
								? `${allowedCategoryIds.length} categoría(s) permitida(s)`
								: 'Todas las categorías'}
						</Badge>
						<ChevronDown
							aria-hidden="true"
							className={cn(
								'text-muted-foreground h-4 w-4 transition-transform duration-150',
								isOpen && 'rotate-180'
							)}
						/>
					</div>
				</button>

				{isOpen && (
					<div className="border-border border-t px-4 py-3 text-xs">
						{isLoading ? (
							<p className="text-muted-foreground">Calculando acceso efectivo...</p>
						) : permissionGroupIds.length === 0 ? (
							<p className="text-muted-foreground">
								Selecciona uno o más grupos de permisos para visualizar qué módulos
								del menú lateral habilitará esta política.
							</p>
						) : unlockedGroups.length === 0 ? (
							<p className="text-muted-foreground">
								Los permisos seleccionados no habilitan rutas adicionales del menú
								lateral (pueden ser acciones internas o de detalle).
							</p>
						) : (
							<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
								{unlockedGroups.map(group => (
									<div
										key={group.id}
										className="border-border bg-card space-y-1.5 rounded-lg border p-2.5"
									>
										<p className="text-muted-foreground text-[11px] font-bold uppercase">
											{group.label}
										</p>
										<ul className="space-y-1">
											{group.items.map(item => (
												<li
													key={item.path}
													className="text-foreground truncate"
													title={item.desc}
												>
													• {item.title}
												</li>
											))}
										</ul>
									</div>
								))}
							</div>
						)}
					</div>
				)}
			</section>
		)
	}
)

AccessPolicyEffectivePreview.displayName = 'AccessPolicyEffectivePreview'
