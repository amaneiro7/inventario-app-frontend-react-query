import { memo } from 'react'
import { DeviceNetworkFilter } from '@/entities/devices/devices/application/network/DeviceNetworkFilter'
import { type DeviceBaseFilters } from '@/entities/devices/devices/application/createDeviceQueryParams'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { useGetAllNetworkDevices } from '@/entities/devices/devices/infra/hook/useGetAllNetworkDevices'
import { TableGenericDeviceBody } from '@/entities/devices/devices/infra/ui/DeviceTable/TableGenericDeviceBody'
import { TableGenericDeviceCell } from '@/entities/devices/devices/infra/ui/DeviceTable/TableGenericDeviceCell'
import { useTableGenericDeviceBody } from '@/entities/devices/devices/infra/ui/DeviceTable/useTableGenericDeviceBody'
import { useTableSelection } from '@/shared/lib/hooks/useTableSelection'
import { TableLayout } from '@/shared/ui/layouts/TableLayout'

interface TableNetworkWrapperProps {
	query: DeviceBaseFilters
	handlePageSize: (pageSize: number) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	handleSort: (field: string) => Promise<void>
	handleChange: (name: string, value: string | number) => void
}

export const TableNetworkWrapper = memo(
	({
		query,
		handleSort,
		handleChange,
		handlePageSize,
		handlePageClick
	}: TableNetworkWrapperProps) => {
		const { devices, isError, isLoading, isFetching, isPlaceholderData } =
			useGetAllNetworkDevices(query)
		const { dialogRef, handleCloseModal, handleViewDetails, selectedDevice } =
			useTableGenericDeviceBody<DeviceDto>()
		const {
			selectedItems,
			selectedCount,
			allOnPageSelected,
			someOnPageSelected,
			isSelected,
			toggleItem,
			toggleAllOnPage,
			clearSelection
		} = useTableSelection<DeviceDto>(devices?.data ?? [])

		return (
			<TableLayout
				storageKey="network-table-column-widths-v1"
				handleChange={handleChange}
				handlePageClick={handlePageClick}
				handlePageSize={handlePageSize}
				handleSort={handleSort}
				orderBy={query?.orderBy}
				orderType={query?.orderType}
				dataIsLoaded={devices !== undefined}
				pageSizeOptions={DeviceNetworkFilter.pageSizeOptions}
				defaultPageSize={DeviceNetworkFilter.defaultPageSize}
				isError={isError}
				isLoading={isLoading}
				isFetching={isFetching}
				isPlaceholderData={isPlaceholderData}
				typeOfSiteId={query?.typeOfSiteId}
				page={devices?.info?.page}
				pageNumber={query?.pageNumber}
				totalPage={devices?.info?.totalPage}
				pageSize={query?.pageSize}
				total={devices?.info?.total}
				selection={{
					selectedCount,
					selectedItems,
					allOnPageSelected,
					someOnPageSelected,
					hasRows: Boolean(devices?.data?.length),
					onToggleAllOnPage: toggleAllOnPage,
					onClearSelection: clearSelection
				}}
			>
				<TableGenericDeviceBody
					dialogRef={dialogRef}
					handleCloseModal={handleCloseModal}
					selectedDevice={selectedDevice}
					isError={isError}
					devices={devices?.data}
				>
					{devices !== undefined && (
						<TableGenericDeviceCell
							handleViewDetails={handleViewDetails}
							devices={devices.data}
							isSelected={isSelected}
							onToggleItem={toggleItem}
						/>
					)}
				</TableGenericDeviceBody>
			</TableLayout>
		)
	}
)

TableNetworkWrapper.displayName = 'TableNetworkWrapper'
