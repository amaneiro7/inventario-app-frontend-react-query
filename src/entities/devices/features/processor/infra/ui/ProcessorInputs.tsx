import { lazy, memo, useMemo } from 'react'
import { useGetAllProcessor } from '@/entities/devices/features/processor/infra/hooks/useGetAllProcessors'
import { ProcessorCores } from '@/entities/devices/features/processor/domain/value-object/ProcessorCores'
import { ProcessorFrequency } from '@/entities/devices/features/processor/domain/value-object/ProcessorFrequency'
import { Input } from '@/shared/ui/Input/Input'
import { Checkbox } from '@/shared/ui/Checkbox'
import {
	type ProcessorsErrors,
	type Action
} from '@/entities/devices/features/processor/infra/reducers/processorFormReducer'
import { type ProcessorParams } from '@/entities/devices/features/processor/domain/dto/Processor.dto'

const HelpTooltip = lazy(() =>
	import('@/shared/ui/HelpTooltip').then(m => ({ default: m.HelpTooltip }))
)

interface ProcessorInputsProps {
	errors?: ProcessorsErrors
	formData: ProcessorParams
	isLoading: boolean
	canEdit?: boolean
	handleChange: (name: Action['type'], value: string | number | boolean) => void
}

export const ProcessorInputs = memo(
	({ errors, formData, isLoading, canEdit, handleChange }: ProcessorInputsProps) => {
		const { data: processor } = useGetAllProcessor({})

		const productOptions = useMemo(() => {
			const productCollectionList = new Set<string>()
			processor?.data?.forEach(item => {
				if (item.productCollection) {
					productCollectionList.add(item.productCollection)
				}
			})
			return Array.from(productCollectionList).sort()
		}, [processor])

		return (
			<>
				<div className="flex items-start gap-2">
					<Input
						id="productCollection"
						value={formData.productCollection}
						name="productCollection"
						label="Colección de Productos"
						isLoading={isLoading}
						onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
							handleChange('productCollection', e.target.value)
						}
						error={!!errors?.productCollection}
						errorMessage={errors?.productCollection}
						required
						readOnly={!canEdit}
						list="productCollectionList"
					/>
					<HelpTooltip text="Familia o serie del procesador (ej. Intel Core i5, AMD Ryzen 7, Xeon)." />
				</div>
				<datalist id="productCollectionList">
					{productOptions.map(option => (
						<option key={option} value={option}>
							{option}
						</option>
					))}
				</datalist>
				<div className="flex items-start gap-2">
					<Input
						id="numberModel"
						value={formData.numberModel}
						name="numberModel"
						isLoading={isLoading}
						label="Número de modelo del procesador"
						onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
							handleChange('numberModel', e.target.value)
						}
						error={!!errors?.numberModel}
						errorMessage={errors?.numberModel}
						readOnly={!canEdit}
						required
					/>
					<HelpTooltip text="Código o generación exacta del procesador (ej. 12400, 10510U, 5600G)." />
				</div>
				<div className="grid gap-4 md:grid-cols-3">
					<div className="flex items-start gap-2">
						<Input
							id="processor-cores"
							value={formData.cores}
							name="cores"
							isLoading={isLoading}
							type="number"
							label="cores o núcleos"
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								handleChange('cores', Number(e.target.value))
							}
							error={!!errors?.cores}
							errorMessage={errors?.cores}
							required
							readOnly={!canEdit}
							min={ProcessorCores.MIN}
							max={ProcessorCores.MAX}
						/>
						<HelpTooltip text="Cantidad de núcleos físicos de procesamiento." />
					</div>
					<div className="flex items-start gap-2">
						<Input
							id="processor-frequency"
							value={formData.frequency}
							name="frequency"
							isLoading={isLoading}
							type="number"
							label="Frecuencia"
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								handleChange('frequency', Number(e.target.value))
							}
							rightAdorment={<p>Ghz</p>}
							error={!!errors?.frequency}
							errorMessage={errors?.frequency}
							required
							readOnly={!canEdit}
							min={ProcessorFrequency.MIN}
							max={ProcessorFrequency.MAX}
							step={0.01}
						/>
						<HelpTooltip text="Velocidad base o nominal de reloj medida en GHz." />
					</div>
					<div className="flex items-center gap-2">
						<Checkbox
							text="Multihilo (Threads)"
							name="threads"
							value={formData.threads}
							readOnly={!canEdit}
							onChange={e => {
								handleChange('threads', e.target.checked)
							}}
						/>
						<HelpTooltip text="Indica si el procesador soporta ejecución multihilo simultánea (Hyper-Threading / SMT)." />
					</div>
				</div>
			</>
		)
	}
)

ProcessorInputs.displayName = 'ProcessorInputs'
