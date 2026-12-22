import { useCallback, useMemo, useState } from 'react'
import { useGetAllCargo } from '@/entities/employee/cargo/infra/hook/useGetAllCargo'
import { useFilterOptions } from '@/shared/lib/hooks/useFilterOptions'
import { Combobox } from '@/shared/ui/Input/Combobox'
import Typography from '@/shared/ui/Typography'
import { TransferListItem } from '../../../../../shared/ui/TransferList/TransferListItem'
import { type CargoDto } from '@/entities/employee/cargo/domain/dto/Cargo.dto'

interface CargoTransferListProps {
	value?: CargoDto['id'][]
	name: string
	error?: string
	required?: boolean
	disabled?: boolean
	isLoading?: boolean
	readonly?: boolean
	onAddCargo: (name: 'addCargo', value: string) => void
	onRemoveCargo: (name: 'removeCargo', value: string) => void
}

const CARGOS_DEFAULT_ITEMS: CargoDto['id'][] = []
/**
 * `CargoTransferList` is a functional component that provides a dual-list interface
 * for selecting and managing cargos. It allows users to search for available cargos
 * and add/remove them from a selected list.
 */
export function CargoTransferList({
	value: cargos = CARGOS_DEFAULT_ITEMS,
	name,
	error = '',
	required = false,
	disabled = false,
	readonly = false,
	isLoading = false,
	onAddCargo,
	onRemoveCargo
}: CargoTransferListProps) {
	const [inputValue, setInputValue] = useState('')
	const { data: allCargos, isLoading: loading } = useGetAllCargo({})

	const availableOptions = useMemo(
		() => allCargos?.data?.filter(cargo => !cargos.includes(cargo.id)) ?? [],
		[allCargos, cargos]
	)

	const filteredOptions = useFilterOptions({ inputValue, options: availableOptions })

	const handleAddCargo = useCallback(
		(cargoId: string) => {
			onAddCargo('addCargo', cargoId)
		},
		[onAddCargo]
	)

	const handleRemoveCargo = useCallback(
		(cargoId: string) => {
			onRemoveCargo('removeCargo', cargoId)
		},
		[onRemoveCargo]
	)

	return (
		<div className="grid items-start justify-between gap-4 md:grid-cols-2">
			<Combobox
				id="CargoId"
				label="Cargos"
				value=""
				inputValue={inputValue}
				name={name}
				required={required}
				disabled={disabled}
				error={!!error}
				autoClosePopover={false}
				errorMessage={error}
				loading={loading}
				isLoading={isLoading}
				options={filteredOptions}
				onInputChange={setInputValue}
				onChangeValue={(_name, value) => handleAddCargo(value)}
				readOnly={readonly}
			/>
			<div className="border-border bg-card overflow-hidden rounded-lg border shadow-sm dark:shadow-black/30">
				<Typography color="white" className="bg-azul w-full rounded-t px-4 py-2">
					Cargo Seleccionados
				</Typography>
				{cargos.length > 0 ? (
					<ul className="flex w-full flex-col rounded">
						{cargos.map(cargoId => {
							const cargo = allCargos?.data?.find(c => c.id === cargoId)
							return (
								<TransferListItem
									isLoading={isLoading}
									key={cargoId}
									id={cargoId}
									name={cargo?.name}
									readOnly={readonly}
									onRemove={handleRemoveCargo}
								/>
							)
						})}
					</ul>
				) : (
					<Typography className="p-2" variant="p" color="gris">
						No se han seleccionado cargos.
					</Typography>
				)}
			</div>
		</div>
	)
}
