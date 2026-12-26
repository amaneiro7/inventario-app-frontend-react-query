import { memo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { type OrderBy } from '@/entities/shared/domain/criteria/OrderBy'
import { type OrderType } from '@/entities/shared/domain/criteria/OrderType'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { Badge } from '@/shared/ui/Badge'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableCellEmpty } from '@/shared/ui/Table/TableCellEmpty'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TablePageWrapper } from '@/shared/ui/Table/TablePageWrapper'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableScrollContainer } from '@/shared/ui/Table/TableScrollContainer'
import { ActionMenu } from '@/widgets/ActionMenu'
import { type PermissionGroupDto } from '../../domain/dto/PermissionGroup.dto'
import { useDeletePermissionGroup } from '../hooks/useDeletePermissionGroup'

const MAX_VISIBLE_PERMISSIONS = 4

interface PermissionGroupTableViewProps {
	permissionGroups: PermissionGroupDto[]
	showSkeletons: boolean
	skeletonCount: number
	isRefreshing: boolean
	isStaleData: boolean
	orderBy?: Primitives<OrderBy>
	orderType?: Primitives<OrderType>
	handleSort: (field: string) => Promise<void>
}

const PermissionGroupRow = memo(({ group }: { group: PermissionGroupDto }) => {
	const navigate = useNavigate()
	const { handleRemove } = useDeletePermissionGroup()
	const handleEdit = useCallback(() => {
		navigate(`/form/permission-groups/edit/${group.id}`)
	}, [navigate, group.id])

	const visible = group.permissions.slice(0, MAX_VISIBLE_PERMISSIONS)
	const hidden = group.permissions.length - visible.length

	return (
		<TableRow>
			<TableCell size="large" className="py-1.5 whitespace-normal">
				<span className="text-azul dark:text-azul-300 text-xs font-semibold">
					{group.name}
				</span>
			</TableCell>
			<TableCell size="xLarge" title={group.description} className="py-1.5 text-xs whitespace-normal">
				<span className="line-clamp-2">{group.description || '—'}</span>
			</TableCell>
			<TableCell size="xxLarge" className="py-1.5 whitespace-normal">
				<div className="flex flex-wrap gap-1">
					{visible.map(perm => (
						<Badge
							key={perm.id}
							variant="secondary"
							className="bg-verde border-0 text-[10px] text-white"
						>
							{perm.name}
						</Badge>
					))}
					{hidden > 0 && (
						<Badge
							variant="secondary"
							className="border-0 bg-gray-200 text-[10px] text-gray-700 dark:bg-slate-800 dark:text-slate-300"
						>
							+{hidden} más
						</Badge>
					)}
					{group.permissions.length === 0 && (
						<span className="text-muted-foreground text-xs">Sin permisos</span>
					)}
				</div>
			</TableCell>
			<TableCell size="small" align="right" stickyRight className="pe-2">
				<ActionMenu handleDelete={() => handleRemove(group.id)} handleEdit={handleEdit} />
			</TableCell>
		</TableRow>
	)
})
PermissionGroupRow.displayName = 'PermissionGroupRow'

export function PermissionGroupTableView({
	permissionGroups,
	showSkeletons,
	skeletonCount,
	isRefreshing,
	isStaleData,
	orderBy,
	orderType,
	handleSort
}: PermissionGroupTableViewProps) {
	return (
		<TablePageWrapper>
			<TableScrollContainer
				isFetching={isRefreshing}
				isStaleData={isStaleData}
				className="border-border/70 bg-card rounded-xl border shadow-xs"
			>
				<Table className="w-full" isFetching={isStaleData}>
					<TableHeader>
						<TableRow>
							<TableHead
								size="large"
								orderByField="name"
								orderBy={orderBy}
								orderType={orderType}
								handleSort={handleSort}
							>
								Nombre
							</TableHead>
							<TableHead
								size="xLarge"
								orderByField="description"
								orderBy={orderBy}
								orderType={orderType}
								handleSort={handleSort}
							>
								Descripción
							</TableHead>
							<TableHead size="xxLarge">Permisos</TableHead>
							<TableHead size="small" stickyRight className="text-right">
								Acciones
							</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{showSkeletons ? (
							Array.from({ length: Math.min(skeletonCount, 10) }).map((_, index) => (
								<TableRow key={`pg-row-skeleton-${index}`}>
									<TableCell size="auto" colSpan={4}>
										<div className="bg-muted h-4 w-full animate-pulse rounded" />
									</TableCell>
								</TableRow>
							))
						) : permissionGroups.length === 0 ? (
							<TableCellEmpty />
						) : (
							permissionGroups.map(group => (
								<PermissionGroupRow key={group.id} group={group} />
							))
						)}
					</TableBody>
				</Table>
			</TableScrollContainer>
		</TablePageWrapper>
	)
}
