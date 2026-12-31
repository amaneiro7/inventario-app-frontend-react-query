import { memo } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, RefreshCw, Save } from 'lucide-react'
import type {
	ImportUnresolvedDependencyDto,
	InlineImportAlias
} from '@/entities/deviceImport/domain/deviceImport.types'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import Typography from '@/shared/ui/Typography'
import { useResolveDependenciesStep } from '../model/useResolveDependenciesStep'
import { ResolveDependenciesTable } from './dependencies/ResolveDependenciesTable'

interface ResolveDependenciesStepProps {
	dependencies: ImportUnresolvedDependencyDto[]
	resolvedMap: Record<string, InlineImportAlias>
	canManageAliases: boolean
	isPreviewLoading: boolean
	isSavingAliases: boolean
	onSelectMapping: (dependency: ImportUnresolvedDependencyDto, targetId: string) => void
	onClearMapping: (dependency: ImportUnresolvedDependencyDto) => void
	onRePreviewWithInline: () => void
	onSaveAliasesAndRePreview: () => void
	onBack: () => void
	onContinue: () => void
}

export const ResolveDependenciesStep = memo(
	({
		dependencies,
		resolvedMap,
		canManageAliases,
		isPreviewLoading,
		isSavingAliases,
		onSelectMapping,
		onClearMapping,
		onRePreviewWithInline,
		onSaveAliasesAndRePreview,
		onBack,
		onContinue
	}: ResolveDependenciesStepProps) => {
		const { manualOpenKeys, resolvedCount, isBusy, toggleManual } =
			useResolveDependenciesStep({
				dependencies,
				resolvedMap,
				isPreviewLoading,
				isSavingAliases
			})

		if (dependencies.length === 0) {
			return (
				<Card>
					<CardContent className="flex flex-col items-center gap-4 p-10 text-center">
						<div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
							<CheckCircle2 className="h-6 w-6" aria-hidden="true" />
						</div>
						<div className="space-y-1">
							<Typography variant="h4" weight="semibold" color="foreground">
								¡Sin dependencias pendientes!
							</Typography>
							<Typography
								variant="p"
								option="small"
								color="gray-600"
								className="max-w-md dark:text-slate-400"
							>
								Todos los valores de catálogo del archivo fueron resueltos
								correctamente.
							</Typography>
						</div>
						<div className="flex flex-wrap items-center gap-3">
							<Button
								type="button"
								color="gray"
								size="content"
								buttonSize="medium"
								text="Volver"
								onClick={onBack}
								icon={<ArrowLeft className="h-4 w-4" aria-hidden />}
							/>
							<Button
								type="button"
								color="blue"
								size="content"
								buttonSize="medium"
								text="Continuar a Confirmación"
								onClick={onContinue}
								icon={<ArrowRight className="h-4 w-4" aria-hidden />}
							/>
						</div>
					</CardContent>
				</Card>
			)
		}

		return (
			<div className="space-y-5">
				<Card>
					<CardContent className="space-y-4 p-6">
						<div className="flex flex-wrap items-start justify-between gap-3">
							<div className="space-y-1">
								<Typography variant="h4" weight="semibold" color="foreground">
									2. Resolver dependencias de catálogo
								</Typography>
								<Typography
									variant="p"
									option="small"
									color="gray-600"
									className="dark:text-slate-400"
								>
									Asocia los valores no reconocidos del Excel con registros reales
									del catálogo. Puedes probar los mapeos en vista previa o
									guardarlos como alias permanentes.
								</Typography>
							</div>
							<Badge
								variant={
									resolvedCount === dependencies.length
										? 'success-soft'
										: 'warning-soft'
								}
								size="md"
							>
								{resolvedCount} de {dependencies.length} resueltas
							</Badge>
						</div>

						<ResolveDependenciesTable
							dependencies={dependencies}
							resolvedMap={resolvedMap}
							manualOpenKeys={manualOpenKeys}
							isBusy={isBusy}
							onToggleManual={toggleManual}
							onSelectMapping={onSelectMapping}
							onClearMapping={onClearMapping}
						/>

						{resolvedCount < dependencies.length && (
							<Typography
								variant="p"
								option="tiny"
								className="text-amber-700 dark:text-amber-300"
							>
								Las filas asociadas a dependencias sin resolver permanecerán en
								estado <strong>Requiere revisión</strong> y serán omitidas al
								aplicar el lote.
							</Typography>
						)}

						<div className="border-border flex flex-wrap items-center justify-between gap-3 border-t pt-4">
							<Button
								type="button"
								color="gray"
								size="content"
								buttonSize="medium"
								text="Volver"
								disabled={isBusy}
								onClick={onBack}
								icon={<ArrowLeft className="h-4 w-4" aria-hidden />}
							/>

							<div className="flex flex-wrap items-center gap-2.5">
								<Button
									type="button"
									color="orange"
									size="content"
									buttonSize="medium"
									text="Probar mapeos en vista previa"
									disabled={resolvedCount === 0 || isBusy}
									onClick={onRePreviewWithInline}
									icon={
										isPreviewLoading ? (
											<CircleSpinningIcon width={18} />
										) : (
											<RefreshCw className="h-4 w-4" aria-hidden />
										)
									}
								/>

								{canManageAliases && (
									<Button
										type="button"
										color="green"
										size="content"
										buttonSize="medium"
										text="Guardar alias y re-analizar"
										disabled={resolvedCount === 0 || isBusy}
										onClick={onSaveAliasesAndRePreview}
										icon={
											isSavingAliases ? (
												<CircleSpinningIcon width={18} />
											) : (
												<Save className="h-4 w-4" aria-hidden />
											)
										}
									/>
								)}

								<Button
									type="button"
									color="blue"
									size="content"
									buttonSize="medium"
									text="Continuar a Confirmación"
									disabled={isBusy}
									onClick={onContinue}
									icon={<ArrowRight className="h-4 w-4" aria-hidden />}
								/>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>
		)
	}
)

ResolveDependenciesStep.displayName = 'ResolveDependenciesStep'
