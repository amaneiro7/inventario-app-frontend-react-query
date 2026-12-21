import { useId } from 'react'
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
		<div className="flex flex-col gap-1 text-xs">
			<label htmlFor={controlId} className="text-foreground font-medium">
				{label}
			</label>
			<Select value={selectValue} onValueChange={handleValueChange} disabled={disabled}>
				<SelectTrigger id={controlId} className="h-8 text-xs">
					<SelectValue placeholder={placeholder} />
				</SelectTrigger>
				<SelectContent usePortal={!inModal}>
					{allLabel && <SelectItem value={ALL_SENTINEL}>{allLabel}</SelectItem>}
					{options.map(opt => (
						<SelectItem key={opt.value} value={opt.value}>
							{opt.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</div>
	)
}
