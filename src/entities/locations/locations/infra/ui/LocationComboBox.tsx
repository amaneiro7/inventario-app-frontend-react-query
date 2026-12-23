import { useState, memo, useMemo, useCallback } from 'react'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { useGetAllLocations } from '@/entities/locations/locations/infra/hook/useGetAllLocation'
import { StatusOptions } from '@/entities/status/status/domain/entity/StatusOptions'
import { TypeOfSiteOptions } from '@/entities/locations/typeOfSites/domain/entity/TypeOfSiteOptions'
import { Combobox } from '@/shared/ui/Input/Combobox'
import { type LocationFilters } from '@/entities/locations/locations/application/CreateLocationQueryParams'

interface BaseProps {
	value?: string
	name: string
	label?: string
	typeOfSiteId?: string
	siteId?: string
	statusId?: string
	cityId?: string
	stateId?: string
	regionId?: string
	administrativeRegionId?: string
	error?: string
	required?: boolean
	disabled?: boolean
	readonly?: boolean
	isLoading?: boolean
}
interface SearchProps extends BaseProps {
	method: 'search'
	handleChange: (name: string, value: string | number) => void
	handleFormChange?: never
}

interface FormProps extends BaseProps {
	method: 'form'
	handleFormChange: (params: {
		value: string
		typeOfSiteId?: string
		ipAddress?: string | null
	}) => void
	handleChange?: never
}

type Props = SearchProps | FormProps

function getTypeOfSiteFilter(
	typeOfSiteId?: string,
	statusId?: string
): string | string[] | undefined {
	if (typeOfSiteId) return typeOfSiteId

	switch (statusId) {
		case StatusOptions.INUSE:
		case StatusOptions.PRESTAMO:
		case StatusOptions.CONTINGENCIA:
		case StatusOptions.GUARDIA:
		case StatusOptions.JORNADA:
		case StatusOptions.DISPONIBLE:
			return [TypeOfSiteOptions.AGENCY, TypeOfSiteOptions.ADMINISTRATIVE]
		case StatusOptions.INALMACEN:
		case StatusOptions.DESINCORPORADO:
			return TypeOfSiteOptions.ALMACEN
		default:
			return undefined
	}
}

export const LocationCombobox = memo(function ({
	value = '',
	name,
	error = '',
	label = 'Ubicación',
	required = false,
	disabled = false,
	readonly = false,
	isLoading = false,
	typeOfSiteId,
	siteId,
	statusId,
	method = 'search',
	cityId,
	stateId,
	regionId,
	administrativeRegionId,
	handleChange,
	handleFormChange
}: Props) {
	const [inputValue, setInputValue] = useState('')
	const [debouncedSearch] = useDebounce(inputValue)
	const typeOfSiteFilter = useMemo(
		() => getTypeOfSiteFilter(typeOfSiteId, statusId),
		[typeOfSiteId, statusId]
	)
	const query: LocationFilters = useMemo(() => {
		const isSearching = Boolean(debouncedSearch)
		return {
			id: isSearching ? undefined : value || undefined,
			name: isSearching ? debouncedSearch : undefined,
			pageSize: isSearching ? undefined : 10,
			typeOfSiteId: typeOfSiteFilter,
			siteId,
			cityId,
			stateId,
			regionId,
			administrativeRegionId
		}
	}, [
		debouncedSearch,
		value,
		typeOfSiteFilter,
		siteId,
		cityId,
		stateId,
		regionId,
		administrativeRegionId
	])

	const { data, isLoading: loadingLocations, isFetching } = useGetAllLocations(query)
	const options = useMemo(() => data?.data ?? [], [data])

	const handleChangeValue = useCallback(
		(inputName: string, selectedValue: string | number) => {
			const stringValue = String(selectedValue)
			if (method === 'form' && handleFormChange) {
				const selectedLocation = options.find(location => location.id === stringValue) // Optional chaining
				handleFormChange({
					value: stringValue,
					ipAddress: selectedLocation?.subnet,
					typeOfSiteId: selectedLocation?.typeOfSiteId
				})
			} else if (method === 'search' && handleChange) {
				handleChange(inputName, selectedValue)
			}
		},
		[method, options, handleChange, handleFormChange]
	)
	return (
		<>
			<Combobox
				id="location"
				label={label}
				value={value}
				inputValue={inputValue}
				name={name}
				required={required}
				disabled={disabled}
				error={!!error}
				errorMessage={error}
				loading={loadingLocations || isFetching}
				isLoading={isLoading}
				options={options}
				onChangeValue={handleChangeValue}
				onInputChange={setInputValue}
				readOnly={readonly}
			/>
		</>
	)
})
