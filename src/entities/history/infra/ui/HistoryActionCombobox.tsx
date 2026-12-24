import { useMemo } from 'react'
import { Combobox } from '@/shared/ui/Input/Combobox'
import { getHistoryActionOptions } from './getHistoryActionOptions'

interface HistoryActionComboboxProps {
	value?: string | null
	name: string
	handleChange: (name: string, value: string | number) => void
}

/**
 * `HistoryActionCombobox` is a functional component that provides a dropdown for filtering history actions.
 * It allows users to select between 'Todos' (All), 'Modificación' (Update), and 'Creación' (Create).
 * When 'Todos' is selected, it translates to an empty string for filtering purposes.
 */
export function HistoryActionCombobox({ value, name, handleChange }: HistoryActionComboboxProps) {
	const options = useMemo(() => {
		const actionOptions = getHistoryActionOptions()
		actionOptions.push({ id: 'all', name: 'Todos' })
		actionOptions.sort((a, b) => a.name.localeCompare(b.name))
		return actionOptions
	}, [])
	return (
		<>
			<Combobox
				id="historyAction"
				label="Filtrar por tipo operación"
				value={value ?? 'all'}
				name={name}
				options={options}
				searchField={false}
				onChangeValue={(fieldName, fieldValue) => {
					const newValue = fieldValue === 'all' ? '' : fieldValue
					handleChange(fieldName, newValue)
				}}
			/>
		</>
	)
}
