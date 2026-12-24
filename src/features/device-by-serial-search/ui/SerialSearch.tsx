import { useMemo, useState } from 'react'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { useGetAllDevicesInputSearch } from '@/entities/devices/devices/infra/hook/useGetAllDevicesInputSearch'
import { SearchInput } from '@/shared/ui/Input/Search'
import { DeviceRenderOption } from '@/shared/ui/Input/Combobox/RenderOption/DeviceRenderOption'
import { type DeviceBaseFilters } from '@/entities/devices/devices/application/createDeviceQueryParams'

export function SerialSearch() {
	const [searchValue, setSearchValue] = useState('')
	const [debouncedSearch] = useDebounce(searchValue, 250)
	const [value, setValue] = useState('')

	const query: DeviceBaseFilters = useMemo(() => {
		return {
			...(debouncedSearch ? { serial: debouncedSearch } : { pageSize: 10 }),
			...{ orderBy: 'categoryId' }
		}
	}, [debouncedSearch])

	const { data: devices, isLoading } = useGetAllDevicesInputSearch(query)

	const options = useMemo(() => devices?.data ?? [], [devices])

	const handleValue = (nextValue: string) => {
		setValue(nextValue)
	}
	return (
		<SearchInput
			id="serial-search-form"
			search={searchValue}
			handleChange={nextSearch => {
				setSearchValue(nextSearch.toUpperCase().trim())
			}}
			url={`/form/device/edit/${value}`}
			name="serialSearch"
			onChangeValue={handleValue}
			loading={isLoading}
			options={options}
			value={value}
			displayAccessor="serial"
			title="Búsqueda por serial"
			renderOption={DeviceRenderOption}
		/>
	)
}
