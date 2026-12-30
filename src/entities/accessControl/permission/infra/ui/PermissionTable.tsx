import { memo } from 'react'
import { useNavigate } from 'react-router-dom'
import { describePermission } from '@/shared/config/permissionMetadata'
import { Badge } from '@/shared/ui/Badge'
import { ActionMenu } from '@/widgets/ActionMenu'
import { useDeletePermission } from '../hooks/useDeletePermission'
import { type PermissionDto } from '../../domain/dto/Permission.dto'

import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableCellError } from '@/shared/ui/Table/TableCellError'
import { TableCellEmpty } from '@/shared/ui/Table/TableCellEmpty'

interface PermissionTableProps {
	permissions?: PermissionDto[]
	isError: boolean
}

export const PermissionTable = memo(({ isError, permissions }: PermissionTableProps) => {
	const { handleRemove } = useDeletePermission()
	const navigate = useNavigate()

	const handleEdit = (id: string) => {
		navigate(`/form/permission/edit/${id}`)
	}

	if (isError) {
		return <TableCellError />
	}
	if (permissions && permissions.length === 0) {
		return <TableCellEmpty />
	}
	return (
		<>
			{permissions?.map(permission => {
				const meta = describePermission(permission.name)
				return (
					<TableRow key={permission.id}>
						<TableCell
							aria-colindex={1}
							size="xxLarge"
							value={permission.name}
							className="py-2 whitespace-normal"
						>
							<div className="space-y-1">
								<div className="flex flex-wrap items-center gap-1.5">
									<span className="text-foreground text-xs font-semibold">
										{meta.actionLabel}
									</span>
									<Badge variant="neutral" size="sm">
										{meta.moduleLabel}
									</Badge>
									<Badge variant={meta.badgeVariant} size="sm">
										{meta.levelLabel}
									</Badge>
								</div>
								<p className="text-muted-foreground font-mono text-[11px]">
									{permission.name}
								</p>
							</div>
						</TableCell>
						<TableCell
							aria-colindex={2}
							size="auto"
							value={permission.description || meta.hint}
							className="py-2 text-xs whitespace-normal"
						>
							{permission.description || meta.hint}
						</TableCell>
						<TableCell aria-colindex={3} stickyRight size="xSmall">
							<div className="flex justify-end pt-1 pr-2">
								<ActionMenu
									handleEdit={() => handleEdit(permission.id)}
									handleDelete={() => handleRemove(permission.id)}
								/>
							</div>
						</TableCell>
					</TableRow>
				)
			})}
		</>
	)
})

PermissionTable.displayName = 'PermissionTable'
