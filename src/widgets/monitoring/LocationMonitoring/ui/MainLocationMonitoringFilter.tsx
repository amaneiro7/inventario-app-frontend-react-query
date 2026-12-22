import { memo, useCallback, useState } from 'react'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { useEffectAfterMount } from '@/shared/lib/hooks/useEffectAfterMount'
import { Input } from '@/shared/ui/Input/Input'
import { DeviceMonitoringStatusCombobox } from '@/entities/devices/deviceMonitoring/infra/ui/DeviceMonitoringStatusComboBox'
import { LocationCombobox } from '@/entities/locations/locations/infra/ui/LocationComboBox'
import { SiteCombobox } from '@/entities/locations/site/infra/ui/SiteCombobox'
import { StateCombobox } from '@/entities/locations/state/infra/ui/StateComboBox'
import { CityCombobox } from '@/entities/locations/city/infra/ui/CityComboBox'
import { RegionCombobox } from '@/entities/locations/region/infra/ui/RegionComboBox'
import { AdministrativeRegionCombobox } from '@/entities/locations/administrativeRegion/infra/ui/AdministrativeRegionComboBox'
import { StatusOptions } from '@/entities/status/status/domain/entity/StatusOptions'

export const MainLocationMonitoringFilter = memo(
	({
		handleChange,
		cityId,
		stateId,
		subnet,
		status,
		locationId,
		typeOfSiteId,
		regionId,
		siteId,
		administrativeRegionId
	}: {
		subnet?: string | null
		locationId?: string
		typeOfSiteId?: string
		status?: string
		cityId?: string
		stateId?: string
		regionId?: string
		siteId?: string
		administrativeRegionId?: string
		handleChange: (name: string, value: string | number) => void
	}) => {
		const [localSubnet, setLocalSubnet] = useState(subnet ?? '')

		const [debounceSubnet] = useDebounce(localSubnet)

		useEffectAfterMount(() => {
			handleChange('subnet', debounceSubnet)
		}, [debounceSubnet])

		useEffectAfterMount(() => {
			if (!subnet) {
				setLocalSubnet('')
			}
		}, [subnet])
		const handleSubnet = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
			const value = e.target.value.trim().toUpperCase()
			setLocalSubnet(value)
		}, [])

		return (
			<>
				<Input
					id="subnet-search"
					value={localSubnet}
					label="Subnet"
					name="subnet"
					type="search"
					transform
					placeholder="Buscar por Subnet"
					onChange={handleSubnet}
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
				<DeviceMonitoringStatusCombobox
					name="status"
					handleChange={handleChange}
					value={status}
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

MainLocationMonitoringFilter.displayName = 'MainLocationMonitoringFilter'
