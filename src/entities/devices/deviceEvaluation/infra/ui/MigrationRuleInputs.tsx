import { lazy, memo, Suspense } from 'react'
import { Input } from '@/shared/ui/Input/Input'
import { Checkbox } from '@/shared/ui/Checkbox'
import type {
	Action,
	DefaultMigrationRule,
	MigrationRuleDisabled,
	MigrationRuleErrors,
	MigrationRuleRequired
} from '@/entities/devices/deviceEvaluation/infra/reducers/migrationRuleFormReducer'
import { type FormMode } from '@/shared/lib/hooks/useGetFormMode'
import Typography from '@/shared/ui/Typography';
import CollapsableBoxWrapper from '@/shared/ui/DetailsWrapper/CollapsableBoxWrapper';

const ProcessorTransferList = lazy(() =>
	import('@/entities/devices/features/processor/infra/ui/ProcessorTransferList').then(m => ({
		default: m.ProcessorTransferList
	}))
)
const OperatingSystemTransferList = lazy(() =>
	import('@/entities/devices/features/operatingSystem/operatingSystem/infra/ui/OperatingSystemTransferList').then(m => ({
		default: m.OperatingSystemTransferList
	}))
)
const HelpTooltip = lazy(() =>
	import('@/shared/ui/HelpTooltip').then(m => ({ default: m.HelpTooltip }))
)

interface MigrationRuleInputsProps {
	formData: DefaultMigrationRule
	errors: MigrationRuleErrors
	required: MigrationRuleRequired
	disabled: MigrationRuleDisabled
	mode?: FormMode
	handleChange: (name: Action['type'], value: any) => void
	isLoading: boolean
	canEdit: boolean
}

/**
 * `MigrationRuleInputs` is a memoized functional component that renders the input fields
 * for migration rule information. It includes comboboxes for main category, category, and brand,
 * a text input for the model name, a checkbox for generic models, and dynamically loaded
 * additional features based on the selected main category and category.
 */
export const MigrationRuleInputs = memo(function ({
	errors,
	disabled,
	required,
	formData,
	// mode,
	isLoading,
	canEdit,
	handleChange
}: MigrationRuleInputsProps) {
	return (
		<div className="flex flex-col gap-6">
			{/* Sección 1: Requisitos mínimos y estado */}
			<section className="border-border bg-card text-card-foreground rounded-xl border p-5 shadow-xs">
				<div className="border-border/70 mb-4 border-b pb-3">
					<Typography variant="h4" weight="semibold" color="azul">
						Requisitos mínimos de hardware
					</Typography>
					<Typography variant="p" option="small" className="text-muted-foreground">
						Define las capacidades mínimas requeridas y el estado de la regla.
					</Typography>
				</div>
				<div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-2 lg:grid-cols-3">
					<div className="flex items-start gap-2">
						<Input
							id="min-ram-gb"
							value={formData.minRamGb}
							type="number"
							name="minRamGb"
							isLoading={isLoading}
							label="Memoria RAM Mínima (GB)"
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								handleChange('minRamGb', e.target.value)
							}
							error={!!errors?.minRamGb}
							errorMessage={errors?.minRamGb}
							required={required.minRamGb}
							disabled={disabled.minRamGb}
							readOnly={!canEdit}
						/>
						<HelpTooltip text="Cantidad mínima de memoria RAM (en GB) requerida para aprobar la evaluación de hardware." />
					</div>
					<div className="flex items-start gap-2">
						<Input
							id="min-disk-gb"
							value={formData.minDiskGb}
							type="number"
							name="minDiskGb"
							isLoading={isLoading}
							label="Disco Duro Mínimo (GB)"
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								handleChange('minDiskGb', e.target.value)
							}
							error={!!errors?.minDiskGb}
							errorMessage={errors?.minDiskGb}
							required={required.minDiskGb}
							disabled={disabled.minDiskGb}
							readOnly={!canEdit}
						/>
						<HelpTooltip text="Capacidad mínima de almacenamiento (en GB) exigida en el disco duro principal." />
					</div>
					<div className="flex items-center gap-2">
						<Checkbox
							text="Regla activa"
							name="isActive"
							id="is-active"
							value={formData.isActive}
							readOnly={!canEdit}
							disabled={disabled.isActive}
							onChange={e => {
								handleChange('isActive', e.target.checked)
							}}
						/>
						<HelpTooltip text="Indica si esta regla está habilitada para usarse en las evaluaciones de migración." />
					</div>
				</div>
			</section>

			{/* Informacion Adicional */}
			{/* Sección 2: Procesadores aprobados */}
			<section className="border-border bg-card text-card-foreground rounded-xl border p-5 shadow-xs">
				<div className="border-border/70 mb-4 border-b pb-3">
					<Typography variant="h4" weight="semibold" color="azul">
						Procesadores aprobados
					</Typography>
					<Typography variant="p" option="small" className="text-muted-foreground">
						Selecciona los procesadores compatibles con esta regla de migración.
					</Typography>
				</div>
				<CollapsableBoxWrapper title="Procesadores aprobados" isDefaultOpen={false}>
					<Suspense
						fallback={
							<div className="h-48 w-full animate-pulse rounded-lg bg-gray-100 dark:bg-slate-800" />
						}
					>

						<ProcessorTransferList
							value={formData.approvedProcessors}
							name="processors"
							readonly={!canEdit}
							isLoading={isLoading}
							onAddProcessor={handleChange}
							onRemoveProcessor={handleChange}
						/>
					</Suspense>
				</CollapsableBoxWrapper>
			</section>

			{/* Sección 3: Sistemas Operativos aprobados */}
			<section className="border-border bg-card text-card-foreground rounded-xl border p-5 shadow-xs">
				<div className="border-border/70 mb-4 border-b pb-3">
					<Typography variant="h4" weight="semibold" color="azul">
						Sistemas operativos aprobados
					</Typography>
					<Typography variant="p" option="small" className="text-muted-foreground">
						Selecciona los sistemas operativos permitidos para la evaluación.
					</Typography>
				</div>
				<CollapsableBoxWrapper title="Sistemas operativos a evaluar" isDefaultOpen={false}>
					<Suspense
						fallback={
							<div className="h-48 w-full animate-pulse rounded-lg bg-gray-100 dark:bg-slate-800" />
						}
					>
						<OperatingSystemTransferList
							value={formData.approvedOperatingSystems}
							name="operatingSystem"
							readonly={!canEdit}
							isLoading={isLoading}
							onAddOperatingSystem={handleChange}
							onRemoveOperatingSystem={handleChange}
						/>
					</Suspense>
				</CollapsableBoxWrapper>
			</section>
		</div>
	)
})
