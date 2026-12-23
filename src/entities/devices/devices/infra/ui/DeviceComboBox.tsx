import { useMemo, useState } from 'react'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { Combobox } from '@/shared/ui/Input/Combobox'
import { useGetAllDevicesInputSearch } from '@/entities/devices/devices/infra/hook/useGetAllDevicesInputSearch'
import { DeviceRenderOption } from '@/shared/ui/Input/Combobox/RenderOption/DeviceRenderOption'
import { type DeviceBaseFilters } from '@/entities/devices/devices/application/createDeviceQueryParams'

export function DeviceCombobox({
	value = '',
	name,
	error = '',
	required = false,
	disabled = false,
	readonly = false,
	handleChange
}: {
	value?: string
	name: string
	error?: string
	required?: boolean
	disabled?: boolean
	readonly?: boolean
	handleChange: (name: string, value: string | number) => void
}) {
	const [inputValue, setInputValue] = useState('')
	const [debouncedSearch] = useDebounce(inputValue, 250)

	const query: DeviceBaseFilters = useMemo(() => {
		return {
			...(debouncedSearch ? { id: undefined, serial: debouncedSearch } : { pageSize: 10 }),
			...(value ? { id: value } : {}),
			orderBy: 'categoryId'
		}
	}, [debouncedSearch, value])

	const { data: devices, isLoading, isFetching } = useGetAllDevicesInputSearch(query)

	const options = useMemo(() => devices?.data ?? [], [devices])

	return (
		<>
			<Combobox
				id="deviceId"
				label="Dispositivos"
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
