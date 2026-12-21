import { useGetAllOperatingSystem } from '@/entities/devices/features/operatingSystem/operatingSystem/infra/hook/useGetAllOperatingSystem'
import { createEntitySearch } from '@/shared/ui/EntitySearch/createEntitySearch'

const OperatingSystemSearchComponent = createEntitySearch(useGetAllOperatingSystem)

export function OperatingSystemSearch() {
	return (
		<OperatingSystemSearchComponent
			entityName="operatingSystem"
			urlPrefix="/form/operating-system/edit"
			searchField="name"
			title="Búsqueda por versión de S.O."
		/>
	)
}
