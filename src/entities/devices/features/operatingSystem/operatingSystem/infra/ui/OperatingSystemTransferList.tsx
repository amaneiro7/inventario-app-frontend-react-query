import { useMemo, useState } from 'react'
import { useFilterOptions } from '@/shared/lib/hooks/useFilterOptions'
import { Combobox } from '@/shared/ui/Input/Combobox'
import Typography from '@/shared/ui/Typography'
import { TransferListItem } from '@/shared/ui/TransferList/TransferListItem'
import type { OperatingSystemDto } from '../../domain/dto/OperatingSystem.dto';
import { useGetAllOperatingSystem } from '../hook/useGetAllOperatingSystem';


interface OperatingSystemTransferListProps {
	value?: OperatingSystemDto['id'][]
	name: string
	error?: string
	required?: boolean
	disabled?: boolean
	readonly?: boolean
	isLoading?: boolean
	onAddOperatingSystem: (name: 'addOperatingSystem', value: string) => void
	onRemoveOperatingSystem: (name: 'removeOperatingSystem', value: string) => void
}
const OPERATING_SYSTEM_DEFAULT_ITEMS: OperatingSystemDto['id'][] = []
/**
 * `OperatingSystemTransferList` is a functional component that provides a dual-list interface
 * for selecting and managing OperatingSystems. It allows users to search for available OperatingSystems
 * and add/remove them from a selected list.
 */
export function OperatingSystemTransferList({
	value: OperatingSystems = OPERATING_SYSTEM_DEFAULT_ITEMS,
	name,
	error = '',
	required = false,
	disabled = false,
	readonly = false,
	isLoading = false,
	onAddOperatingSystem,
	onRemoveOperatingSystem
}: OperatingSystemTransferListProps) {
	const [inputValue, setInputValue] = useState('')
	const { data: allOperatingSystems, isLoading: loading } = useGetAllOperatingSystem({
		orderBy: 'name'
	})

	const availableOptions =
		allOperatingSystems?.data?.filter(OperatingSystem => !OperatingSystems.includes(OperatingSystem.id)) ?? []

	const filteredOptions = useFilterOptions({ inputValue, options: availableOptions })

	const handleAddOperatingSystem = (OperatingSystemId: string) => onAddOperatingSystem('addOperatingSystem', OperatingSystemId)

	const handleRemoveOperatingSystem = (OperatingSystemId: string) =>
		onRemoveOperatingSystem('removeOperatingSystem', OperatingSystemId)

	const OperatingSystemsListName = useMemo(
		() =>
			(OperatingSystems ?? [])
				.map(id => allOperatingSystems?.data?.find(c => c.id === id))
				.filter((p): p is OperatingSystemDto => !!p)
				.sort((a, b) => a.name.localeCompare(b.name)),
		[OperatingSystems, allOperatingSystems?.data]
	)

	return (
		<div className="grid items-start justify-between gap-4 md:grid-cols-2">
			<Combobox
				id="OperatingSystemId"
				label="Sistemas Operativos"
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
				onChangeValue={(_name, value) => handleAddOperatingSystem(value)}
				readOnly={readonly}
			/>
			<div className="border-border bg-card overflow-hidden rounded-lg border shadow-sm dark:shadow-black/30">
				<Typography color="white" className="bg-azul w-full rounded-t px-4 py-2">
					Sistemas Operativos Seleccionados
				</Typography>
				{OperatingSystems.length > 0 ? (
					<ul className="flex w-full flex-col rounded">
						{OperatingSystemsListName.map(OperatingSystem => (
							<TransferListItem
								key={OperatingSystem.id}
								id={OperatingSystem.id}
								name={OperatingSystem.name}
								isLoading={isLoading}
								readOnly={readonly}
								onRemove={handleRemoveOperatingSystem}
							/>
						))}
					</ul>
				) : (
					<Typography className="p-2" variant="p" color="gris">
						No se han seleccionado sistemas operativos.
					</Typography>
				)}
			</div>
		</div>
	)
}
