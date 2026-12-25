import { Eye } from 'lucide-react'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'

interface OrgUnitEmployeesSectionProps {
	unitName: string
	hasCargoFilter: boolean
	employees: EmployeeDto[]
	totalEmployees: number
	totalPages: number
	pageNumber: number
	pageSize: number
	pageSizeOptions: number[]
	onlyActiveEmployees: boolean
	isLoading: boolean
	isFetching: boolean
	isError: boolean
	onToggleOnlyActive: (checked: boolean) => void
	onRetry: () => void
	onViewDetails: (employee: EmployeeDto) => void
	onPageChange: (nextPage: number) => void
	onPageSizeChange: (nextSize: number) => void
}

export function OrgUnitEmployeesSection({
	unitName,
	hasCargoFilter,
	employees,
	totalEmployees,
	totalPages,
	pageNumber,
	pageSize,
	pageSizeOptions,
	onlyActiveEmployees,
	isLoading,
	isFetching,
	isError,
	onToggleOnlyActive,
	onRetry,
	onViewDetails,
	onPageChange,
	onPageSizeChange
}: OrgUnitEmployeesSectionProps) {
	return (
		<DetailsBoxWrapper data-tour="org-employees" className="gap-3 p-4">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div className="flex items-center gap-2">
					<Icon
						name="users"
						aria-hidden="true"
						className="text-azul dark:text-azul-300 h-4 w-4 shrink-0"
					/>
					<h3 className="text-foreground text-sm font-semibold">Personal asignado</h3>
					<Badge variant="secondary" size="sm" className="font-mono">
						{isLoading ? '...' : totalEmployees}
					</Badge>
				</div>

				<label className="text-foreground flex cursor-pointer items-center gap-1.5 text-xs">
					<input
						type="checkbox"
						checked={onlyActiveEmployees}
						onChange={event => onToggleOnlyActive(event.target.checked)}
						className="accent-azul h-3.5 w-3.5 cursor-pointer rounded"
					/>
					<span>Solo empleados activos</span>
				</label>
			</div>

			{isError ? (
				<Alert variant="destructive">
					<Icon name="alertCircle" aria-hidden="true" className="h-4 w-4" />
					<AlertTitle as="h4">Error al consultar empleados</AlertTitle>
					<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
						<span>No se pudo cargar el personal de esta unidad.</span>
						<Button
							type="button"
							color="blancoRed"
							size="content"
							buttonSize="small"
							text="Reintentar"
							onClick={onRetry}
						/>
					</AlertDescription>
				</Alert>
			) : isLoading ? (
				<div className="space-y-2" aria-label="Cargando empleados de la unidad">
					{Array.from({ length: 4 }).map((_, index) => (
						<div key={index} className="bg-muted h-12 animate-pulse rounded-lg" />
					))}
				</div>
			) : employees.length === 0 ? (
				<p className="text-muted-foreground py-6 text-center text-xs">
					No hay empleados asignados directamente a{' '}
					<strong className="text-foreground">{unitName}</strong>
					{hasCargoFilter ? ' con ese cargo.' : '.'}
				</p>
			) : (
				<>
					{isFetching && (
						<output
							className="text-muted-foreground block text-right text-[11px]"
							aria-live="polite"
						>
							Actualizando...
						</output>
					)}
					<ul className="divide-border/60 divide-y">
						{employees.map(emp => {
							const fullName = `${emp.name} ${emp.lastName}`.trim()
							return (
								<li
									key={emp.id}
									className="hover:bg-muted/40 flex flex-wrap items-center justify-between gap-3 rounded-lg px-2 py-2 transition-colors"
								>
									<div className="min-w-0 flex-1 space-y-0.5">
										<div className="flex flex-wrap items-center gap-2">
											<span className="text-foreground text-sm font-semibold">
												{fullName || emp.userName}
											</span>
											<span className="text-muted-foreground font-mono text-xs">
												@{emp.userName}
											</span>
											{!emp.isStillWorking && (
												<Badge variant="danger-soft" size="sm">
													Egresado
												</Badge>
											)}
										</div>
										<div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs">
											{emp.cargo?.name && <span>{emp.cargo.name}</span>}
											{emp.location?.name && <span>{emp.location.name}</span>}
											{emp.email && <span>{emp.email}</span>}
										</div>
									</div>

									<Button
										type="button"
										color="blanco"
										size="content"
										buttonSize="small"
										text="Ver detalle"
										aria-label={`Ver detalle de ${fullName || emp.userName}`}
										icon={<Eye className="h-4 w-4" aria-hidden="true" />}
										onClick={() => onViewDetails(emp)}
									/>
								</li>
							)
						})}
					</ul>

					{totalPages > 1 && (
						<PaginationBar
							registerOptions={pageSizeOptions}
							totalPages={totalPages}
							total={totalEmployees}
							currentPage={pageNumber}
							pageSize={pageSize}
							handlePageClick={({ selected }) => onPageChange(selected + 1)}
							handlePageSize={onPageSizeChange}
						/>
					)}
				</>
			)}
		</DetailsBoxWrapper>
	)
}
