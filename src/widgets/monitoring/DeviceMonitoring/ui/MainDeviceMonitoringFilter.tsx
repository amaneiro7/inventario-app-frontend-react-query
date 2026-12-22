import { memo } from 'react'
import { Input } from '@/shared/ui/Input/Input'
import { StatusOptions } from '@/entities/status/status/domain/entity/StatusOptions'
import { DeviceMonitoringStatusCombobox } from '@/entities/devices/deviceMonitoring/infra/ui/DeviceMonitoringStatusComboBox'
import { StateCombobox } from '@/entities/locations/state/infra/ui/StateComboBox'
import { SiteCombobox } from '@/entities/locations/site/infra/ui/SiteCombobox'
import { CityCombobox } from '@/entities/locations/city/infra/ui/CityComboBox'
import { LocationCombobox } from '@/entities/locations/locations/infra/ui/LocationComboBox'
import { RegionCombobox } from '@/entities/locations/region/infra/ui/RegionComboBox'
import { AdministrativeRegionCombobox } from '@/entities/locations/administrativeRegion/infra/ui/AdministrativeRegionComboBox'
import { useMainDeviceMonitoringFilter } from '../Model/useMainDeviceMonitoringFilter'

export const MainDeviceMonitoringFilter = memo(
	({
		handleChange,
		cityId,
		stateId,
		siteId,
		ipAddress,
		status,
		computerName,
		locationId,
		regionId,
		administrativeRegionId,
		typeOfSiteId
	}: {
		ipAddress?: string | null
		computerName?: string
		status?: string
		cityId?: string
		siteId?: string
		stateId?: string
		regionId?: string
		administrativeRegionId?: string
		locationId?: string
		typeOfSiteId?: string
		handleChange: (name: string, value: string | number) => void
	}) => {
		const { handleComputerName, handleIpAddress, localComputerName, localIpAddress } =
			useMainDeviceMonitoringFilter({
				ipAddress,
				computerName,
				handleChange
			})

		return (
			<>
				<Input
					id="ipAddress-search"
					value={localIpAddress}
					label="Dirección IP"
					name="ipAddress"
					type="search"
					transform
					placeholder="Buscar por IP"
					onChange={handleIpAddress}
				/>
				<Input
					id="computerName-search"
					value={localComputerName}
					label="Nombre de equipo"
					name="computerName"
					type="search"
					transform
					placeholder="Buscar por nombre de equipo"
					onChange={handleComputerName}
				/>
				<DeviceMonitoringStatusCombobox
					name="status"
					type="device"
					handleChange={handleChange}
					value={status}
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
					statusId={StatusOptions.INUSE}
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
				<StateCombobox
					name="stateId"
					regionId={regionId}
					administrativeRegionId={administrativeRegionId}
					handleChange={handleChange}
					value={stateId}
				/>
				<CityCombobox
					name="cityId"
					stateId={stateId}
					regionId={regionId}
					administrativeRegionId={administrativeRegionId}
					value={cityId}
					handleChange={handleChange}
				/>
				<SiteCombobox
					name="siteId"
					method="search"
					cityId={cityId}
					stateId={stateId}
					regionId={regionId}
					administrativeRegionId={administrativeRegionId}
					value={siteId}
					handleChange={handleChange}
				/>
			</>
		)
	}
)

MainDeviceMonitoringFilter.displayName = 'MainDeviceMonitoringFilter'
