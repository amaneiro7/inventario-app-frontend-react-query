import {
	SOFTWARE_APPROVAL_BADGE_VARIANT,
	SOFTWARE_APPROVAL_LABELS,
	SOFTWARE_LICENSE_MODEL_LABELS,
	SOFTWARE_TYPE_LABELS,
	type SoftwareDto
} from '@/entities/software/domain/software.types'
import { Badge } from '@/shared/ui/Badge'
import { IconButton } from '@/shared/ui/Button'
import { Icon } from '@/shared/ui/icon/Icon'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableCellEmpty } from '@/shared/ui/Table/TableCellEmpty'
import { TableCellError } from '@/shared/ui/Table/TableCellError'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TablePageWrapper } from '@/shared/ui/Table/TablePageWrapper'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableScrollContainer } from '@/shared/ui/Table/TableScrollContainer'

type CompatibleOsFamilyEntry = string | { id: string; name?: string }

function resolveOsFamilyId(entry: CompatibleOsFamilyEntry): string {
	return typeof entry === 'string' ? entry : entry.id
}

function resolveOsFamilyLabel(
	entry: CompatibleOsFamilyEntry,
	osFamilyNameById: Map<string, string>
): string {
	if (typeof entry === 'string') {
		return osFamilyNameById.get(entry) ?? entry
	}
	return entry.name ?? osFamilyNameById.get(entry.id) ?? entry.id
}

interface SoftwareCatalogTableProps {
	rows: SoftwareDto[]
	osFamilyNameById: Map<string, string>
	isLoading: boolean
	isError: boolean
	isRefreshing: boolean
	isStaleData: boolean
	canUpdate: boolean
	canDelete: boolean
	onEdit: (item: SoftwareDto) => void
	onDelete: (item: SoftwareDto) => void
}

export function SoftwareCatalogTable({
	rows,
	osFamilyNameById,
	isLoading,
	isError,
	isRefreshing,
	isStaleData,
	canUpdate,
	canDelete,
	onEdit,
	onDelete
}: SoftwareCatalogTableProps) {
	const showActionsColumn = canUpdate || canDelete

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
							<TableHead size="xLarge">Software / Fabricante</TableHead>
							<TableHead size="medium">Tipo</TableHead>
							<TableHead size="medium">Licenciamiento</TableHead>
							<TableHead size="large">S.O. Compatibles</TableHead>
							<TableHead size="small">Aprobación</TableHead>
							<TableHead size="xSmall">Estado</TableHead>
							{showActionsColumn && (
								<TableHead size="small" stickyRight className="text-right">
									Acciones
								</TableHead>
							)}
						</TableRow>
					</TableHeader>
					<TableBody>
						{isLoading ? (
							Array.from({ length: 5 }).map((_, index) => (
								<TableRow key={`sw-skeleton-${index}`}>
									<TableCell size="auto" colSpan={showActionsColumn ? 7 : 6}>
										<div className="bg-muted h-4 w-full animate-pulse rounded" />
									</TableCell>
								</TableRow>
							))
						) : isError ? (
							<TableCellError />
						) : rows.length === 0 ? (
							<TableCellEmpty />
						) : (
							rows.map(item => (
								<TableRow key={item.id}>
									<TableCell size="xLarge" className="py-1.5 whitespace-normal">
										<div className="font-semibold">{item.name}</div>
										<div className="text-muted-foreground text-xs">
											{item.publisher}
										</div>
									</TableCell>
									<TableCell size="medium">
										{SOFTWARE_TYPE_LABELS[item.softwareType] ??
											item.softwareType}
									</TableCell>
									<TableCell size="medium">
										{SOFTWARE_LICENSE_MODEL_LABELS[item.licenseModel] ??
											item.licenseModel}
									</TableCell>
									<TableCell size="large" className="py-1 whitespace-normal">
										{item.compatibleOsFamilies &&
										item.compatibleOsFamilies.length > 0 ? (
											<div className="flex flex-wrap gap-1">
												{(
													item.compatibleOsFamilies as CompatibleOsFamilyEntry[]
												).map(entry => {
													const familyId = resolveOsFamilyId(entry)
													return (
														<Badge
															key={familyId}
															variant="neutral"
															size="sm"
														>
															{resolveOsFamilyLabel(
																entry,
																osFamilyNameById
															)}
														</Badge>
													)
												})}
											</div>
										) : (
											<span className="text-muted-foreground text-xs">
												Multiplataforma / N/A
											</span>
										)}
									</TableCell>
									<TableCell size="small">
										<Badge
											variant={
												SOFTWARE_APPROVAL_BADGE_VARIANT[
													item.approvalStatus
												] ?? 'neutral'
											}
											size="sm"
										>
											{SOFTWARE_APPROVAL_LABELS[item.approvalStatus] ??
												item.approvalStatus}
										</Badge>
									</TableCell>
									<TableCell size="xSmall">
										<Badge
											variant={item.isActive ? 'success-soft' : 'neutral'}
											size="sm"
										>
											{item.isActive ? 'Activo' : 'Inactivo'}
										</Badge>
									</TableCell>
									{showActionsColumn && (
										<TableCell
											size="small"
											align="right"
											stickyRight
											className="pe-2"
										>
											<div className="flex items-center justify-end gap-1">
												{canUpdate && (
													<IconButton
														label={`Editar ${item.name}`}
														size="sm"
														color="ghost"
														onClick={() => onEdit(item)}
														className="text-azul hover:bg-azul/10 dark:text-azul-300 border-transparent"
														icon={
															<Icon
																name="edit"
																className="h-4 w-4"
															/>
														}
													/>
												)}
												{canDelete && (
													<IconButton
														label={`Eliminar ${item.name}`}
														size="sm"
														color="ghost"
														onClick={() => onDelete(item)}
														className="text-rojo hover:bg-rojo/10 border-transparent"
														icon={
															<Icon
																name="trash"
																className="h-4 w-4"
															/>
														}
													/>
												)}
											</div>
										</TableCell>
									)}
								</TableRow>
							))
						)}
					</TableBody>
				</Table>
			</TableScrollContainer>
		</TablePageWrapper>
	)
}
