import { type SoftwareProfileDto } from '@/entities/software/domain/softwareProfile.types'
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

interface SoftwareProfilesTableProps {
	rows: SoftwareProfileDto[]
	isLoading: boolean
	isError: boolean
	isRefreshing: boolean
	isStaleData: boolean
	canApply: boolean
	canUpdate: boolean
	canDelete: boolean
	onApply: (profile: SoftwareProfileDto) => void
	onEdit: (profile: SoftwareProfileDto) => void
	onDelete: (profile: SoftwareProfileDto) => void
}

export function SoftwareProfilesTable({
	rows,
	isLoading,
	isError,
	isRefreshing,
	isStaleData,
	canApply,
	canUpdate,
	canDelete,
	onApply,
	onEdit,
	onDelete
}: SoftwareProfilesTableProps) {
	const showActionsColumn = canApply || canUpdate || canDelete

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
							<TableHead size="xLarge">Perfil / Alcance</TableHead>
							<TableHead size="large">Cargos asociados</TableHead>
							<TableHead size="large">Categorías asociadas</TableHead>
							<TableHead size="medium">Programas</TableHead>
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
								<TableRow key={`profile-skeleton-${index}`}>
									<TableCell size="auto" colSpan={showActionsColumn ? 6 : 5}>
										<div className="bg-muted h-4 w-full animate-pulse rounded" />
									</TableCell>
								</TableRow>
							))
						) : isError ? (
							<TableCellError />
						) : rows.length === 0 ? (
							<TableCellEmpty />
						) : (
							rows.map(profile => {
								const requiredCount = profile.items.filter(i => i.isRequired).length
								return (
									<TableRow key={profile.id}>
										<TableCell size="xLarge" className="py-1.5 whitespace-normal">
											<div className="flex flex-wrap items-center gap-1.5">
												<span className="font-semibold">
													{profile.name}
												</span>
												{profile.isBaseDefault && (
													<Badge variant="info-soft" size="sm">
														Estándar Base
													</Badge>
												)}
											</div>
											{profile.description && (
												<div className="text-muted-foreground text-xs">
													{profile.description}
												</div>
											)}
										</TableCell>
										<TableCell size="large" className="py-1 whitespace-normal">
											{profile.cargos.length > 0 ? (
												<div className="flex flex-wrap gap-1">
													{profile.cargos.slice(0, 3).map(cargo => (
														<Badge
															key={cargo.id}
															variant="neutral"
															size="sm"
														>
															{cargo.name}
														</Badge>
													))}
													{profile.cargos.length > 3 && (
														<Badge variant="outline" size="sm">
															+{profile.cargos.length - 3}
														</Badge>
													)}
												</div>
											) : (
												<span className="text-muted-foreground text-xs">
													{profile.isBaseDefault ? 'Todos' : 'Ninguno'}
												</span>
											)}
										</TableCell>
										<TableCell size="large" className="py-1 whitespace-normal">
											{profile.categories.length > 0 ? (
												<div className="flex flex-wrap gap-1">
													{profile.categories.slice(0, 3).map(cat => (
														<Badge
															key={cat.id}
															variant="outline"
															size="sm"
														>
															{cat.name}
														</Badge>
													))}
													{profile.categories.length > 3 && (
														<Badge variant="outline" size="sm">
															+{profile.categories.length - 3}
														</Badge>
													)}
												</div>
											) : (
												<span className="text-muted-foreground text-xs">
													Todas
												</span>
											)}
										</TableCell>
										<TableCell size="medium" className="py-1 whitespace-normal">
											<div className="text-xs font-medium">
												{profile.items.length}{' '}
												{profile.items.length === 1
													? 'programa'
													: 'programas'}
											</div>
											<div className="text-muted-foreground text-[11px]">
												{requiredCount} obligatorios
											</div>
										</TableCell>
										<TableCell size="xSmall">
											<Badge
												variant={
													profile.isActive ? 'success-soft' : 'neutral'
												}
												size="sm"
											>
												{profile.isActive ? 'Activo' : 'Inactivo'}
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
													{canApply && profile.isActive && (
														<IconButton
															label={`Aplicar perfil ${profile.name} a un equipo`}
															size="sm"
															color="ghost"
															onClick={() => onApply(profile)}
															className="border-transparent text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400"
															icon={
																<Icon
																	name="laptopMinimalCheck"
																	className="h-4 w-4"
																/>
															}
														/>
													)}
													{canUpdate && (
														<IconButton
															label={`Editar perfil ${profile.name}`}
															size="sm"
															color="ghost"
															onClick={() => onEdit(profile)}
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
															label={`Eliminar perfil ${profile.name}`}
															size="sm"
															color="ghost"
															onClick={() => onDelete(profile)}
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
								)
							})
						)}
					</TableBody>
				</Table>
			</TableScrollContainer>
		</TablePageWrapper>
	)
}
