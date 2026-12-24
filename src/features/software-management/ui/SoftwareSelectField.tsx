import { useId } from 'react'
import { InputBase } from '@/shared/ui/Input/InputBase'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '@/shared/ui/Select'

export interface SoftwareSelectOption {
	value: string
	label: string
	disabled?: boolean
}

interface SoftwareSelectFieldProps {
	id?: string
	label: string
	value: string
	options: SoftwareSelectOption[]
	onValueChange: (value: string) => void
	allLabel?: string
	placeholder?: string
	disabled?: boolean
	inModal?: boolean
}

const ALL_SENTINEL = '__ALL__'

export function SoftwareSelectField({
	id,
	label,
	value,
	options,
	onValueChange,
	allLabel,
	placeholder = 'Seleccionar...',
	disabled = false,
	inModal = false
}: SoftwareSelectFieldProps) {
	const generatedId = useId()
	const controlId = id ?? generatedId
	const selectValue = allLabel ? value || ALL_SENTINEL : value

	const handleValueChange = (next: string) => {
		onValueChange(next === ALL_SENTINEL ? '' : next)
	}

	return (
		<InputBase
			id={controlId}
			name={controlId}
			label={label}
			value={selectValue}
			transform
			disabled={disabled}
		>
			<Select value={selectValue} onValueChange={handleValueChange} disabled={disabled}>
				<SelectTrigger
					id={controlId}
					aria-label={label}
					className="h-full w-full rounded-[inherit] border-0 bg-transparent px-3 py-1.5 text-xs shadow-none focus:ring-0"
				>
					<SelectValue placeholder={placeholder} />
				</SelectTrigger>
				<SelectContent usePortal={!inModal}>
					{allLabel && <SelectItem value={ALL_SENTINEL}>{allLabel}</SelectItem>}
					{options.map(opt => (
						<SelectItem key={opt.value} value={opt.value} disabled={opt.disabled}>
							{opt.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</InputBase>
	)
}
