import { memo } from 'react'
import { useGetAllScreenDevices } from '@/entities/devices/devices/infra/hook/useGetAllScreenDevices'
import { DeviceScreenFilter } from '@/entities/devices/devices/application/screenFilter/DeviceScreenFilter'
import { useTableGenericDeviceBody } from '@/entities/devices/devices/infra/ui/DeviceTable/useTableGenericDeviceBody'
import { useTableSelection } from '@/shared/lib/hooks/useTableSelection'
import { type DeviceBaseFilters } from '@/entities/devices/devices/application/createDeviceQueryParams'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'

import { TableLayout } from '@/shared/ui/layouts/TableLayout'
import { TableGenericDeviceBody } from '@/entities/devices/devices/infra/ui/DeviceTable/TableGenericDeviceBody'
import { TableGenericDeviceCell } from '@/entities/devices/devices/infra/ui/DeviceTable/TableGenericDeviceCell'

interface TableScreenWrapperProps {
	query: DeviceBaseFilters
	handlePageSize: (pageSize: number) => void
	handlePageClick: ({ selected }: { selected: number }) => void
	handleSort: (field: string) => Promise<void>
	handleChange: (name: string, value: string | number) => void
}

export const TableScreenWrapper = memo(
	({
		query,
		handleSort,
		handleChange,
		handlePageSize,
		handlePageClick
	}: TableScreenWrapperProps) => {
		const { devices, isError, isLoading, isFetching, isPlaceholderData } =
			useGetAllScreenDevices(query)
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
				storageKey="screen-table-column-widths-v1"
				handleChange={handleChange}
				handlePageClick={handlePageClick}
				handlePageSize={handlePageSize}
				handleSort={handleSort}
				orderBy={query?.orderBy}
				orderType={query?.orderType}
				dataIsLoaded={devices !== undefined}
				pageSizeOptions={DeviceScreenFilter.pageSizeOptions}
				defaultPageSize={DeviceScreenFilter.defaultPageSize}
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
TableScreenWrapper.displayName = 'TableScreenWrapper'
