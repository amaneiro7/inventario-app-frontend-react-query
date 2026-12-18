import { useMemo, useState } from 'react'
import { useGetAllProcessor } from '@/entities/devices/features/processor/infra/hooks/useGetAllProcessors'
import { useFilterOptions } from '@/shared/lib/hooks/useFilterOptions'
import { Combobox } from '@/shared/ui/Input/Combobox'
import Typography from '@/shared/ui/Typography'
import { TransferListItem } from '@/shared/ui/TransferList/TransferListItem'
import { type ProcessorDto } from '@/entities/devices/features/processor/domain/dto/Processor.dto'

interface ProcessorTransferListProps {
	value?: ProcessorDto['id'][]
	name: string
	error?: string
	required?: boolean
	disabled?: boolean
	readonly?: boolean
	isLoading?: boolean
	onAddProcessor: (name: 'addProcessor', value: string) => void
	onRemoveProcessor: (name: 'removeProcessor', value: string) => void
}
const PROCESSORS_DEFAULT_ITEMS: ProcessorDto['id'][] = []
/**
 * `ProcessorTransferList` is a functional component that provides a dual-list interface
 * for selecting and managing processors. It allows users to search for available processors
 * and add/remove them from a selected list.
 */
export function ProcessorTransferList({
	value: processors = PROCESSORS_DEFAULT_ITEMS,
	name,
	error = '',
	required = false,
	disabled = false,
	readonly = false,
	isLoading = false,
	onAddProcessor,
	onRemoveProcessor
}: ProcessorTransferListProps) {
	const [inputValue, setInputValue] = useState('')
	const { data: allProcessors, isLoading: loading } = useGetAllProcessor({
		orderBy: 'productCollection'
	})

	const availableOptions =
		allProcessors?.data?.filter(processor => !processors.includes(processor.id)) ?? []

	const filteredOptions = useFilterOptions({ inputValue, options: availableOptions })

	const handleAddProcessor = (processorId: string) => onAddProcessor('addProcessor', processorId)

	const handleRemoveProcessor = (processorId: string) =>
		onRemoveProcessor('removeProcessor', processorId)

	const processorsListName = useMemo(
		() =>
			(processors ?? [])
				.map(id => allProcessors?.data?.find(c => c.id === id))
				.filter((p): p is ProcessorDto => !!p)
				.sort((a, b) => a.name.localeCompare(b.name)),
		[processors, allProcessors?.data]
	)

	return (
		<div className="grid items-start justify-between gap-4 md:grid-cols-2">
			<Combobox
				id="ProcessorId"
				label="Procesadores"
				value=""
				inputValue={inputValue}
				autoClosePopover={false}
				name={name}
				required={required}
				disabled={disabled}
				error={!!error}
				errorMessage={error}
				loading={loading}
				isLoading={isLoading}
				options={filteredOptions}
				onInputChange={setInputValue}
				onChangeValue={(_name, value) => handleAddProcessor(value)}
				readOnly={readonly}
			/>
			<div className="border-border bg-card overflow-hidden rounded-lg border shadow-sm dark:shadow-black/30">
				<Typography color="white" className="bg-azul w-full rounded-t px-4 py-2">
					Procesadores Seleccionados
				</Typography>
				{processors.length > 0 ? (
					<ul className="flex w-full flex-col rounded">
						{processorsListName.map(processor => (
							<TransferListItem
								key={processor.id}
								id={processor.id}
								name={processor.name}
								isLoading={isLoading}
								readOnly={readonly}
								onRemove={handleRemoveProcessor}
							/>
						))}
					</ul>
				) : (
					<Typography className="p-2" variant="p" color="gris">
						No se han seleccionado procesadores.
					</Typography>
				)}
			</div>
		</div>
	)
}
