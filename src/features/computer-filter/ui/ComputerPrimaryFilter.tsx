import { memo } from 'react'
import { Input } from '@/shared/ui/Input/Input'
import { CategoryCombobox } from '@/entities/category/infra/ui/CategoryComboBox'
import { EmployeeCombobox } from '@/entities/employee/employee/infra/ui/EmployeeComboBox'
import { LocationCombobox } from '@/entities/locations/locations/infra/ui/LocationComboBox'
import { RegionCombobox } from '@/entities/locations/region/infra/ui/RegionComboBox'
import { AdministrativeRegionCombobox } from '@/entities/locations/administrativeRegion/infra/ui/AdministrativeRegionComboBox'
import { UnidadCombobox } from '@/entities/employee/unidad/infra/ui/UnidadComboBox'
import { useComputerPrimaryFilter } from '../model/useComputerPrimaryFilter'

export const ComputerPrimaryFilter = memo(
	({
		handleChange,
		employeeId,
		categoryId,
		mainCategoryId,
		locationId,
		regionId,
		cityId,
		stateId,
		administrativeRegionId,
		typeOfSiteId,
		serial,
		unidadId
	}: {
		employeeId?: string
		categoryId?: string
		mainCategoryId?: string
		cityId?: string
		stateId?: string
		regionId?: string
		administrativeRegionId?: string
		locationId?: string
		serial?: string
		unidadId?: string
		typeOfSiteId?: string
		handleChange: (name: string, value: string | number) => void
	}) => {
		const { handleSerial, localSerial } = useComputerPrimaryFilter({
			serial,
			handleChange
		})

		return (
			<>
				<EmployeeCombobox
					name="employeeId"
					handleChange={handleChange}
					value={employeeId}
				/>

				<CategoryCombobox
					name="categoryId"
					mainCategoryId={mainCategoryId}
					handleChange={handleChange}
					value={categoryId}
				/>

				<Input
					id="serial-search"
					value={localSerial}
					label="Serial"
					name="serial"
					type="search"
					onChange={handleSerial}
				/>

				<LocationCombobox
					name="locationId"
					handleChange={handleChange}
					value={locationId}
					method="search"
					typeOfSiteId={typeOfSiteId}
					cityId={cityId}
					stateId={stateId}
					regionId={regionId}
					administrativeRegionId={administrativeRegionId}
				/>

				<AdministrativeRegionCombobox
					name="administrativeRegionId"
					handleChange={handleChange}
					value={administrativeRegionId}
				/>

				<RegionCombobox
					name="regionId"
					administrativeRegionId={administrativeRegionId}
					handleChange={handleChange}
					value={regionId}
				/>

				<UnidadCombobox
					name="unidadId"
					method="search"
					handleChange={handleChange}
					value={unidadId}
				/>
			</>
		)
	}
)

ComputerPrimaryFilter.displayName = 'ComputerPrimaryFilter'
