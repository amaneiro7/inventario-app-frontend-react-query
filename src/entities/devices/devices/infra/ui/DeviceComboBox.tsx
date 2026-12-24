import { useMemo, useState } from 'react'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { Combobox } from '@/shared/ui/Input/Combobox'
import { useGetAllDevicesInputSearch } from '@/entities/devices/devices/infra/hook/useGetAllDevicesInputSearch'
import { DeviceRenderOption } from '@/shared/ui/Input/Combobox/RenderOption/DeviceRenderOption'
import { type DeviceBaseFilters } from '@/entities/devices/devices/application/createDeviceQueryParams'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { isCategoryAllowed } from '@/features/auth/lib/allowedCategories'

export function DeviceCombobox({
	value = '',
	name,
	label = 'Dispositivos',
	error = '',
	required = false,
	disabled = false,
	readonly = false,
	handleChange
}: {
	value?: string
	name: string
	label?: string
	error?: string
	required?: boolean
	disabled?: boolean
	readonly?: boolean
	handleChange: (name: string, value: string | number) => void
}) {
	const [inputValue, setInputValue] = useState('')
	const [debouncedSearch] = useDebounce(inputValue, 250)
	const { allowedCategoryIds } = usePermissionCheck()

	const query: DeviceBaseFilters = useMemo(() => {
		return {
			...(debouncedSearch ? { id: undefined, serial: debouncedSearch } : { pageSize: 10 }),
			...(value ? { id: value } : {}),
			orderBy: 'categoryId'
		}
	}, [debouncedSearch, value])

	const { data: devices, isLoading, isFetching } = useGetAllDevicesInputSearch(query)

	const options = useMemo(() => {
		const rawDevices = devices?.data ?? []
		if (!allowedCategoryIds) {
			return rawDevices
		}
		return rawDevices.filter(device => isCategoryAllowed(device.categoryId, allowedCategoryIds))
	}, [devices?.data, allowedCategoryIds])

	return (
		<>
			<Combobox
				id="deviceId"
				label={label}
				value={value}
				inputValue={inputValue}
				name={name}
				required={required}
				disabled={disabled}
				error={!!error}
				errorMessage={error}
				loading={isLoading || isFetching}
				options={options}
				onInputChange={setInputValue}
				onChangeValue={handleChange}
				displayAccessor="serial"
				readOnly={readonly}
				renderOption={DeviceRenderOption}
			/>
		</>
	)
}
