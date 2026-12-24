import { lazy, memo, Suspense } from 'react'
import { formatDateToUTC } from '@/shared/lib/utils/formatDateToUTC'
import { useTableGenericDeviceBody } from '@/entities/devices/devices/infra/ui/DeviceTable/useTableGenericDeviceBody'
import { getShipmentStatusText } from './GetShipmentStatusText'
import { getShipmentStatusColor } from './GetShipmentStatusColor'
import { Tag } from '@/shared/ui/Tag'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableCellOpenIcon } from '@/shared/ui/Table/TableCellOpenIcon'
import { TableCellError } from '@/shared/ui/Table/TableCellError'
import { TableCellEmpty } from '@/shared/ui/Table/TableCellEmpty'
import { Dialog } from '@/shared/ui/Modal/Modal'
import { type StatusEnum } from '../../domain/value-object/ShipmentStatus'
import { type ShipmentDto } from '@/entities/shipment/domain/dto/Shipment.dto'

const DetailsShipmentModal = lazy(() =>
	import('./DetailsShipmentModal').then(m => ({ default: m.DetailsShipmentModal }))
)
interface TableShipmentProps {
	shipments?: ShipmentDto[]
	isError: boolean
	isColumnVisible?: (id: string) => boolean
}

/**
 * `TableShipment` is a memoized component that renders a table of Shipment records.
 * It handles displaying loading states, error states, empty states, and individual Shipment rows
 * with expandable details.
 */
export const TableShipment = memo(({ shipments, isError, isColumnVisible }: TableShipmentProps) => {
	const showCol = (id: string) => (isColumnVisible ? isColumnVisible(id) : true)
	const { dialogRef, handleCloseModal, handleViewDetails, selectedDevice } =
		useTableGenericDeviceBody<ShipmentDto>()

	if (isError) {
		return <TableCellError />
	}
	if (shipments && shipments.length === 0) {
		return <TableCellEmpty />
	}

	return (
		<>
			{shipments?.map(shipment => {
				const deliveryDate = shipment.deliveryDate
					? formatDateToUTC(shipment.deliveryDate)
					: 'Pendiente'
				const shipmentDate = formatDateToUTC(shipment.shipmentDate)
				const status = shipment.status as StatusEnum
				const reason = shipment.reason
					.split('_')
					.map(word => word.charAt(0).toUpperCase() + word.slice(1))
					.join(' ')
				return (
					<TableRow key={shipment.id}>
						{showCol('shipmentCode') && (
							<TableCell aria-colindex={1} size="small" value={shipment.shipmentCode}>
								{shipment.shipmentCode}
							</TableCell>
						)}

						{showCol('status') && (
							<TableCell
								aria-colindex={2}
								size="xSmall"
								value={status}
								className="@t-xs:table-cell hidden"
							>
								<Tag
									backgroundColor={getShipmentStatusColor(status)}
									iconText={getShipmentStatusText(status)}
									color="white"
									option="tiny"
								/>
							</TableCell>
						)}

						{showCol('sentBy') && (
							<TableCell
								aria-colindex={3}
								size="small"
								value={`${shipment?.fromUser?.employee?.name} ${shipment?.fromUser?.employee?.lastName}`}
								className="@t-2xl:table-cell hidden"
							>
								{`${shipment?.fromUser?.employee?.name} ${shipment?.fromUser?.employee?.lastName}`}
							</TableCell>
						)}

						{showCol('origin') && (
							<TableCell
								aria-colindex={4}
								size="large"
								value={shipment.originLocation?.name}
								className="@t-1xl:table-cell hidden"
							>
								{shipment.originLocation?.name}
							</TableCell>
						)}

						{showCol('destination') && (
							<TableCell
								aria-colindex={5}
								size="large"
								value={shipment.destinationLocation?.name}
								className="@t-1md:table-cell hidden"
							>
								{shipment.destinationLocation?.name}
							</TableCell>
						)}

						{showCol('reason') && (
							<TableCell
								aria-colindex={6}
								size="xSmall"
								value={reason}
								className="@t-lg:table-cell hidden"
							>
								{reason}
							</TableCell>
						)}

						{showCol('deviceCount') && (
							<TableCell
								aria-colindex={7}
								size="xSmall"
								value={shipment.shipmentDevice.length}
								className="@t-2lg:table-cell hidden"
							>
								{shipment.shipmentDevice.length}
							</TableCell>
						)}

						{showCol('shipmentDate') && (
							<TableCell
								aria-colindex={8}
								size="small"
								value={shipmentDate}
								className="@t-md:table-cell hidden"
							>
								{shipmentDate}
							</TableCell>
						)}

						{showCol('deliveryDate') && (
							<TableCell
								aria-colindex={9}
								size="small"
								value={deliveryDate}
								className="@t-1md:table-cell hidden"
							>
								{deliveryDate}
							</TableCell>
						)}

						<TableCellOpenIcon index={10} onClick={() => handleViewDetails(shipment)} />
					</TableRow>
				)
			})}
			<Dialog ref={dialogRef}>
				{selectedDevice && (
					<Suspense>
						<DetailsShipmentModal
							onClose={handleCloseModal}
							shipment={selectedDevice}
						/>
					</Suspense>
				)}
			</Dialog>
		</>
	)
})
