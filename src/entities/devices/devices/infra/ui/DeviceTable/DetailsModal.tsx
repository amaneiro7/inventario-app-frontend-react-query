import { DetailModalWrapper } from '@/shared/ui/DescriptionList/DetailModalWrapper'
import { DetailModalHeader } from '@/shared/ui/DescriptionList/DetailModalHeader'
import { DetailModalContent } from '@/shared/ui/DescriptionList/DetailModalContent'
import { ModalTitle } from './ModalTitle'
import { LocationInformation } from './LocationInformation'
import { EmployeeInformation } from './EmployeeInformation'
import { BasicInformation } from './BasicInformation'
import { MonitorInformation } from './MonitorInformation'
import { ComputerInformation } from './ComputerInformation'
import { SoftwareComputerInformation } from './SoftwareComputerInformation'
import { PrinterInformation } from './PrinterInformation'
import { HardDriveInformation } from './HardDriveInformation'
import { DeviceRelationsInformation } from './DeviceRelationsInformation'
import { UltraVncConnectButton } from './UltraVncConnectButton'
import { type DeviceDto } from '../../../domain/dto/Device.dto'

interface DetailsModalProps {
	device: DeviceDto
	onCLose: () => void
}

export const DetailsModal = ({ device, onCLose }: DetailsModalProps) => {
	if (!device) return null

	const { computer, employee, location, model, printer, hardDrive, parentDevice, peripherals } =
		device
	const hasRelations = Boolean(parentDevice || (peripherals && peripherals.length > 0))

	return (
		<DetailModalWrapper>
			{/* --- HEADER --- */}
			<DetailModalHeader
				onClose={onCLose}
				url={`/form/device/edit/${device.id}`}
				detailUrl={`/device/${device.id}`}
				extraActions={
					computer ? (
						<UltraVncConnectButton
							ipAddress={computer.ipAddress}
							computerName={computer.computerName}
							serial={device.serial}
						/>
					) : null
				}
			>
				<ModalTitle
					activo={device.activo}
					category={device.category.name}
					computerName={computer?.computerName}
					serial={device.serial}
					statusId={device.statusId}
					statusName={device.status.name}
				/>
			</DetailModalHeader>

			{/* --- BODY --- */}
			<DetailModalContent>
				{/* --- INFORMACIÓN BÁSICA --- */}
				<BasicInformation device={device} />
				{/* --- Computer --- */}
				{computer && <ComputerInformation device={device} />}
				{/* --- Software --- */}
				{computer && computer.operatingSystem && (
					<SoftwareComputerInformation device={device} />
				)}
				{/* Monitor */}
				{model && model.modelMonitor && (
					<MonitorInformation modelMonitor={model.modelMonitor} />
				)}
				{/* --- UBICACIÓN --- */}
				<LocationInformation location={location} />
				{/* --- MFP --- */}
				{printer && <PrinterInformation device={device} />}
				{/* --- Disco Duro --- */}
				{hardDrive && <HardDriveInformation hardDrive={hardDrive} />}
				{/* --- Employee --- */}
				{employee && <EmployeeInformation employee={employee} />}
				{/* --- Relación Padre / Periféricos --- */}
				{hasRelations && <DeviceRelationsInformation device={device} onClose={onCLose} />}
			</DetailModalContent>
		</DetailModalWrapper>
	)
}
