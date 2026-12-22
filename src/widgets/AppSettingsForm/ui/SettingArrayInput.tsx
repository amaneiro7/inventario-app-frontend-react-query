import { memo, useState } from 'react'
import { Plus } from 'lucide-react'
import { Badge } from '@/shared/ui/Badge'
import { IconButton } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input/Input'
import { cleanStringToArray } from '@/shared/lib/utils/cleanStringToArray'

interface SettingArrayInputProps {
	value: string
	onChange: (value: string) => void
}

export const SettingArrayInput = memo(({ onChange, value }: SettingArrayInputProps) => {
	const [newItem, setNewItem] = useState('')
	const arrayItems = cleanStringToArray(value)

	const handleAddItem = () => {
		if (newItem.trim() === '') return
		const updatedArray = [...arrayItems, newItem.trim()]
		onChange(`['${updatedArray.join("','")}']`)
		setNewItem('')
	}

	const handleRemoveItem = (index: number) => {
		const updated = arrayItems.filter((_, i) => i !== index)
		onChange(`['${updated.join("','")}']`)
	}

	return (
		<div className="max-w-md space-y-3">
			<div className="flex flex-wrap gap-2">
				{arrayItems.map((item, index) => (
					<Badge
						key={`${item}-${index}`}
						variant="secondary"
						onRemove={() => handleRemoveItem(index)}
						removeLabel={`Eliminar dominio ${item}`}
					>
						{item}
					</Badge>
				))}
			</div>
			<div className="flex items-center gap-2">
				<Input
					id="domain-inputs"
					label=""
					aria-label="Agregar nuevo dominio"
					name="Dominios"
					transform
					value={newItem}
					onChange={e => setNewItem(e.target.value)}
					onKeyDown={e => {
						if (e.key === 'Enter') {
							e.preventDefault()
							handleAddItem()
						}
					}}
					placeholder="Agregar nuevo dominio..."
				/>
				<IconButton
					label="Agregar dominio"
					color="outline"
					size="md"
					onClick={handleAddItem}
					icon={<Plus className="h-4 w-4" />}
				/>
			</div>
		</div>
	)
})

SettingArrayInput.displayName = 'SettingArrayInput'
