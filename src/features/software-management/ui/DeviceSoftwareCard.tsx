import { Link } from 'react-router-dom'
import {
	formatIsoDate,
	SOFTWARE_ASSIGNMENT_BADGE_VARIANT,
	SOFTWARE_ASSIGNMENT_STATUS_LABELS
} from '@/entities/software/domain/software.types'
import { type MergedProfileRequirement } from '@/entities/software/domain/softwareProfile.types'
import {
	useApplySoftwareProfileMutation,
	useDeviceSoftwareCompliance,
	useSoftwareAssignmentsList
} from '@/entities/software/infra/useSoftwareQueries'
import { useHasPermission } from '@/features/auth/hook/useHasPermission'
import { PERMISSIONS } from '@/shared/config/permissions'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { LinkAsButton } from '@/shared/ui/Button/LinkAsButton'
import { CardDetail } from '@/shared/ui/DescriptionList/CardDetail'
import { Icon } from '@/shared/ui/icon/Icon'

interface DeviceSoftwareCardProps {
	deviceId?: string
	employeeId?: string
}

function resolveRequirementLabel(req: MergedProfileRequirement): string {
	return req.softwareName ?? req.software?.name ?? req.softwareId
}

export function DeviceSoftwareCard({ deviceId, employeeId }: DeviceSoftwareCardProps) {
	const canViewAssignments = useHasPermission(PERMISSIONS.SOFTWARE_ASSIGNMENTS.READ_LIST)
	const canReadCompliance = useHasPermission(PERMISSIONS.SOFTWARE_PROFILES.READ)
	const canApplyProfiles = useHasPermission(PERMISSIONS.SOFTWARE_PROFILES.APPLY)

	const enabled = canViewAssignments && Boolean(deviceId || employeeId)
	const complianceEnabled = Boolean(deviceId && (canReadCompliance || canApplyProfiles))

	const { data, isLoading } = useSoftwareAssignmentsList(
		{
			pageSize: 10,
			deviceId: deviceId || undefined,
			employeeId: !deviceId && employeeId ? employeeId : undefined
		},
		enabled
	)

	const complianceQuery = useDeviceSoftwareCompliance(deviceId, complianceEnabled)
	const applyMutation = useApplySoftwareProfileMutation()

	if (!canViewAssignments && !complianceEnabled) return null

	const assignments = data?.data ?? []
	const compliance = complianceQuery?.data

	return (
		<CardDetail
			title="Software y Licencias Asignadas"
			icon={<Icon name="layers" aria-hidden="true" className="h-5 w-5" />}
		>
			<div className="space-y-4">
				{complianceEnabled && (
					<div className="border-border/70 bg-muted/20 space-y-2.5 rounded-xl border p-3">
						<div className="flex flex-wrap items-center justify-between gap-2">
							<span className="text-foreground text-xs font-semibold">
								Cumplimiento de Perfiles Estándar
							</span>
							{complianceQuery.isLoading ? (
								<Badge variant="neutral" size="sm">
									Evaluando...
								</Badge>
							) : compliance ? (
								<Badge
									variant={compliance.isCompliant ? 'success-soft' : 'warning-soft'}
									size="sm"
								>
									{compliance.isCompliant
										? 'Cumple estándar'
										: `${compliance.missingRequired.length} obligatorios faltantes`}
								</Badge>
							) : null}
						</div>

						{compliance && (
							<>
								{compliance.applicableProfiles.length > 0 && (
									<div className="flex flex-wrap items-center gap-1.5">
										<span className="text-muted-foreground text-[11px]">
											Perfiles aplicables:
										</span>
										{compliance.applicableProfiles.map(profile => (
											<Badge
												key={profile.id}
												variant={profile.isBaseDefault ? 'info-soft' : 'outline'}
												size="sm"
											>
												{profile.name}
											</Badge>
										))}
									</div>
								)}

								{compliance.missingRequired.length > 0 && (
									<div className="space-y-1">
										<p className="text-rojo-600 dark:text-rojo-400 text-[11px] font-medium">
											Faltante obligatorio ({compliance.missingRequired.length}):
										</p>
										<div className="flex flex-wrap gap-1">
											{compliance.missingRequired.map(req => (
												<Badge
													key={req.softwareId}
													variant="danger-soft"
													size="sm"
												>
													{resolveRequirementLabel(req)}
												</Badge>
											))}
										</div>
									</div>
								)}

								{compliance.missingOptional.length > 0 && (
									<div className="space-y-1">
										<p className="text-muted-foreground text-[11px] font-medium">
											Faltante opcional ({compliance.missingOptional.length}):
										</p>
										<div className="flex flex-wrap gap-1">
											{compliance.missingOptional.map(req => (
												<Badge
													key={req.softwareId}
													variant="neutral"
													size="sm"
												>
													{resolveRequirementLabel(req)}
												</Badge>
											))}
										</div>
									</div>
								)}

								{canApplyProfiles &&
									deviceId &&
									(compliance.missingRequired.length > 0 ||
										compliance.missingOptional.length > 0) && (
										<div className="flex flex-wrap gap-2 pt-1">
											<Button
												type="button"
												color="primary"
												size="content"
												buttonSize="small"
												disabled={applyMutation.isPending}
												text={
													applyMutation.isPending
														? 'Aplicando...'
														: 'Aplicar estándar completo'
												}
												onClick={() => {
													void applyMutation.mutateAsync({
														deviceId,
														payload: { onlyRequired: false }
													})
												}}
											/>
											{compliance.missingRequired.length > 0 &&
												compliance.missingOptional.length > 0 && (
													<Button
														type="button"
														color="blanco"
														size="content"
														buttonSize="small"
														disabled={applyMutation.isPending}
														text="Solo obligatorios"
														onClick={() => {
															void applyMutation.mutateAsync({
																deviceId,
																payload: { onlyRequired: true }
															})
														}}
													/>
												)}
										</div>
									)}
							</>
						)}
					</div>
				)}

				{canViewAssignments &&
					(isLoading ? (
						<div className="bg-muted h-16 animate-pulse rounded-lg" />
					) : assignments.length === 0 ? (
						<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
							<span className="text-muted-foreground">
								No hay software registrado para esta ficha.
							</span>
							<LinkAsButton
								to="/software?tab=assignments"
								text="Ir a Software"
								color="blanco"
								buttonSize="small"
							/>
						</div>
					) : (
						<div className="space-y-3">
							<ul className="divide-border divide-y">
								{assignments.map(item => (
									<li
										key={item.id}
										className="flex flex-wrap items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"
									>
										<div>
											<p className="text-xs font-semibold">
												{item.software?.name ?? item.softwareId}
												{item.installedVersion
													? ` · v${item.installedVersion}`
													: ''}
											</p>
											<p className="text-muted-foreground text-[11px]">
												{item.softwareLicense?.contractCode
													? `Contrato: ${item.softwareLicense.contractCode}`
													: 'Sin licencia vinculada'}{' '}
												· {formatIsoDate(item.assignedAt ?? item.createdAt)}
											</p>
										</div>
										<Badge
											variant={
												SOFTWARE_ASSIGNMENT_BADGE_VARIANT[item.status] ??
												'neutral'
											}
											size="sm"
										>
											{SOFTWARE_ASSIGNMENT_STATUS_LABELS[item.status] ??
												item.status}
										</Badge>
									</li>
								))}
							</ul>
							<div className="flex justify-end">
								<Link
									to="/software?tab=assignments"
									className="text-azul dark:text-azul-300 text-xs font-medium hover:underline"
								>
									Gestionar asignaciones en módulo de Software →
								</Link>
							</div>
						</div>
					))}
			</div>
		</CardDetail>
	)
}
