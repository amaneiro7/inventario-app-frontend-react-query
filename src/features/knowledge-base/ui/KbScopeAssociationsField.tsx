import { useMemo } from 'react'
import { useGetAllCategory } from '@/entities/category/infra/hook/useGetAllCategory'
import { useGetAllOperatingSystemFamily } from '@/entities/devices/features/operatingSystem/operatingSystemFamily/infra/hook/useGetAllOperatingSystem'
import { useGetAllModel } from '@/entities/model/models/infra/hook/useGetAllModel'
import { useSoftwareList } from '@/entities/software/infra/useSoftwareQueries'
import { SoftwareSelectField } from '@/features/software-management/ui/SoftwareSelectField'
import { Badge } from '@/shared/ui/Badge'
import { Icon } from '@/shared/ui/icon/Icon'

export interface ScopeSelection {
	categoryIds: string[]
	modelIds: string[]
	softwareIds: string[]
	operatingSystemFamilyIds: string[]
}

interface KbScopeAssociationsFieldProps {
	value: ScopeSelection
	onChange: (next: ScopeSelection) => void
	disabled?: boolean
	inModal?: boolean
}

interface ChipGroupProps {
	label: string
	selectedIds: string[]
	options: { value: string; label: string }[]
	disabled?: boolean
	inModal?: boolean
	onAdd: (id: string) => void
	onRemove: (id: string) => void
}

function ChipGroupPicker({
	label,
	selectedIds,
	options,
	disabled = false,
	inModal = false,
	onAdd,
	onRemove
}: ChipGroupProps) {
	const availableOptions = useMemo(
		() => options.filter(opt => !selectedIds.includes(opt.value)),
		[options, selectedIds]
	)
	const labelMap = useMemo(
		() => new Map(options.map(opt => [opt.value, opt.label])),
		[options]
	)

	return (
		<div className="space-y-1.5">
			<SoftwareSelectField
				inModal={inModal}
				label={label}
				value=""
				options={availableOptions}
				placeholder="Agregar..."
				disabled={disabled || availableOptions.length === 0}
				onValueChange={val => {
					if (val) onAdd(val)
				}}
			/>
			{selectedIds.length > 0 && (
				<div className="flex flex-wrap gap-1.5">
					{selectedIds.map(id => (
						<Badge key={id} variant="neutral" size="sm" className="gap-1 pe-1">
							<span>{labelMap.get(id) ?? id}</span>
							{!disabled && (
								<button
									type="button"
									aria-label={`Quitar ${labelMap.get(id) ?? id} de ${label}`}
									onClick={() => onRemove(id)}
									className="hover:text-rojo rounded-full p-0.5"
								>
									<Icon name="x" aria-hidden="true" className="h-3 w-3" />
								</button>
							)}
						</Badge>
					))}
				</div>
			)}
		</div>
	)
}

export function KbScopeAssociationsField({
	value,
	onChange,
	disabled = false,
	inModal = false
}: KbScopeAssociationsFieldProps) {
	const { data: categoriesData } = useGetAllCategory({ pageSize: 100 })
	const { data: modelsData } = useGetAllModel({ query: { pageSize: 100 } })
	const { data: softwareData } = useSoftwareList({ pageSize: 100 })
	const { data: osFamiliesData } = useGetAllOperatingSystemFamily({ pageSize: 50 })

	const categoryOptions = useMemo(
		() => (categoriesData?.data ?? []).map(c => ({ value: c.id, label: c.name })),
		[categoriesData]
	)
	const modelOptions = useMemo(
		() => (modelsData?.data ?? []).map(m => ({ value: m.id, label: m.name })),
		[modelsData]
	)
	const softwareOptions = useMemo(
		() => (softwareData?.data ?? []).map(s => ({ value: s.id, label: s.name })),
		[softwareData]
	)
	const osFamilyOptions = useMemo(
		() => (osFamiliesData?.data ?? []).map(f => ({ value: f.id, label: f.name })),
		[osFamiliesData]
	)

	const addId = (key: keyof ScopeSelection, id: string) => {
		if (value[key].includes(id)) return
		onChange({ ...value, [key]: [...value[key], id] })
	}

	const removeId = (key: keyof ScopeSelection, id: string) => {
		onChange({ ...value, [key]: value[key].filter(item => item !== id) })
	}

	return (
		<fieldset className="border-border grid grid-cols-1 gap-3 rounded-lg border p-3 sm:grid-cols-2">
			<legend className="px-1 text-xs font-medium">
				Alcance y vínculos (opcional)
			</legend>
			<ChipGroupPicker
				label="Categorías"
				selectedIds={value.categoryIds}
				options={categoryOptions}
				disabled={disabled}
				inModal={inModal}
				onAdd={id => addId('categoryIds', id)}
				onRemove={id => removeId('categoryIds', id)}
			/>
			<ChipGroupPicker
				label="Modelos"
				selectedIds={value.modelIds}
				options={modelOptions}
				disabled={disabled}
				inModal={inModal}
				onAdd={id => addId('modelIds', id)}
				onRemove={id => removeId('modelIds', id)}
			/>
			<ChipGroupPicker
				label="Software"
				selectedIds={value.softwareIds}
				options={softwareOptions}
				disabled={disabled}
				inModal={inModal}
				onAdd={id => addId('softwareIds', id)}
				onRemove={id => removeId('softwareIds', id)}
			/>
			<ChipGroupPicker
				label="Familias de S.O."
				selectedIds={value.operatingSystemFamilyIds}
				options={osFamilyOptions}
				disabled={disabled}
				inModal={inModal}
				onAdd={id => addId('operatingSystemFamilyIds', id)}
				onRemove={id => removeId('operatingSystemFamilyIds', id)}
			/>
		</fieldset>
	)
}
