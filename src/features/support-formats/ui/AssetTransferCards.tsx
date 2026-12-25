import { CompactInput } from '@/shared/ui/Input/CompactField'
import { SupportFormatSection } from './SupportFormatSection'

interface CostCenterValue {
	codigo: string
	nombre: string
}

interface CostCenterCardProps {
	title: string
	value: CostCenterValue
	codePlaceholder?: string
	onChange: (next: CostCenterValue) => void
}

export function CostCenterCard({
	title,
	value,
	codePlaceholder,
	onChange
}: CostCenterCardProps) {
	return (
		<SupportFormatSection title={title}>
			<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_2fr]">
				<CompactInput
					label="Código"
					value={value.codigo}
					placeholder={codePlaceholder}
					onChange={codigo => onChange({ ...value, codigo })}
				/>
				<CompactInput
					label="Nombre"
					value={value.nombre}
					onChange={nombre => onChange({ ...value, nombre })}
				/>
			</div>
		</SupportFormatSection>
	)
}

interface ResponsibleValue {
	nombre: string
	ci: string
}

interface ResponsibleCardProps {
	title: string
	value: ResponsibleValue
	onChange: (next: ResponsibleValue) => void
}

export function ResponsibleCard({ title, value, onChange }: ResponsibleCardProps) {
	return (
		<SupportFormatSection title={title} className="space-y-2">
			<CompactInput
				label="Nombre"
				value={value.nombre}
				onChange={nombre => onChange({ ...value, nombre })}
			/>
			<CompactInput
				label="Nº C.I."
				value={value.ci}
				onChange={ci => onChange({ ...value, ci })}
			/>
		</SupportFormatSection>
	)
}
