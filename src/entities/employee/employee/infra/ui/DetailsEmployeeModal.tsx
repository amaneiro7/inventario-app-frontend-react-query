import { getRelativeTime } from '@/shared/lib/utils/getRelativeTime'
import { convertNumberMiles } from '@/shared/lib/utils/convertNumberMiles'
import { formatearTelefono } from '@/shared/lib/utils/formatearTelefono'
import { hierarchyLevelTranslations } from '@/entities/employee/unidad/infra/ui/hierarchyLevelTranslations'
import { DetailModalWrapper } from '@/shared/ui/DescriptionList/DetailModalWrapper'
import { DetailModalHeader } from '@/shared/ui/DescriptionList/DetailModalHeader'
import { DetailModalContent } from '@/shared/ui/DescriptionList/DetailModalContent'
import { DetailItem } from '@/shared/ui/DescriptionList/DetailItem'
import { CardDetail } from '@/shared/ui/DescriptionList/CardDetail'
import { Icon } from '@/shared/ui/icon/Icon'
import { EmployeeModalTitle } from './EmployeeModalTitle'
import { EmployeeDeviceSummaryCard } from './EmployeeDeviceSummaryCard'
import { type EmployeeDto } from '../../domain/dto/Employee.dto'

interface DetailsEmployeeModalProps {
	employee: EmployeeDto
	onClose: () => void
}

export const DetailsEmployeeModal = ({ employee, onClose }: DetailsEmployeeModalProps) => {
	const fullName = employee.name ? `${employee?.name} ${employee?.lastName}`.trim() : null
	const cedula = employee.cedula
		? `${employee.nationality}-${convertNumberMiles(employee.cedula)}`
		: null
	const phones = employee.phone?.map(tel => formatearTelefono(tel)).join(' / ')
	const extensions = employee.extension?.map(ext => formatearTelefono(ext)).join(' / ')
	const unidadOrganizativaChain = employee.unidad?.full_chain?.levels
		? employee.unidad.full_chain.levels
		: null

	return (
		<DetailModalWrapper>
			<DetailModalHeader
				onClose={onClose}
				url={`/form/employee/edit/${employee.id}`}
				detailUrl={`/employee/${employee.id}`}
			>
				<EmployeeModalTitle
					isStillWorking={employee.isStillWorking}
					userName={employee.userName}
					type={employee.type}
					user={employee.user}
				/>
			</DetailModalHeader>
			{/* --- Tarjeta de Información Personal y de Contacto --- */}
			<DetailModalContent>
				<CardDetail
					title="Información Personal"
					icon={<Icon name="contact" className="h-5 w-5" />}
				>
					<div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
						{fullName && (
							<DetailItem
								classNameBox="sm:col-span-2"
								label="Nombre Completo"
								value={fullName}
							/>
						)}
						{cedula && <DetailItem label="Cédula" value={cedula} />}
						<DetailItem label="Código de empleado" value={employee?.employeeCode} />
						<DetailItem
							classNameBox="sm:col-span-2"
							label="Email"
							value={employee?.email}
						/>
						<DetailItem classNameBox="sm:col-span-2" label="Teléfonos" value={phones} />
						<DetailItem
							classNameBox="sm:col-span-2"
							label="Extensiones"
							value={extensions}
						/>
					</div>
				</CardDetail>
				{/* --- Tarjeta de Información Organizacional --- */}
				<CardDetail
					// className="lg:col-span-2"
					title="Info. Organizacional"
					icon={<Icon name="briefcase" className="h-5 w-5" />}
				>
					<DetailItem label="Unidad Específica" value={employee?.unidad?.name || 'N/A'} />
					<DetailItem label="Cargo" value={employee?.cargo?.name ?? 'N/A'} />
					{unidadOrganizativaChain &&
						unidadOrganizativaChain.length > 0 &&
						unidadOrganizativaChain.map((level, index) => {
							const levelNum = index + 1
							const levelName = hierarchyLevelTranslations[levelNum]
							const label = `Jerarquía Nivel ${levelNum}${levelName ? ` (${levelName})` : ''}`

							return (
								<DetailItem key={`${level}-${index}`} label={label} value={level} />
							)
						})}
				</CardDetail>
				{/* --- Tarjeta de Ubicación --- */}
				{employee.location && (
					<CardDetail
						// className="lg:col-span-2"
						title="Ubicación"
						icon={<Icon name="mapPin" className="h-5 w-5" />}
					>
						<DetailItem label="Sitio" value={employee?.location?.site?.name} />
						<DetailItem label="Ubicación" value={employee?.location?.name} />
						<DetailItem label="Dirección" value={employee?.location?.site?.address} />
					</CardDetail>
				)}
				{/* --- Tarjeta de Dispositivos Asignados --- */}
				{employee.devices && employee.devices.length > 0 && (
					<CardDetail
						className="lg:col-span-2"
						title={`Dispositivos Asignados (${employee.devices.length})`}
						icon={<Icon name="computer" className="h-5 w-5" />}
					>
						<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
							{employee.devices.map(device => (
								<EmployeeDeviceSummaryCard key={device.id} device={device} />
							))}
						</div>
					</CardDetail>
				)}
				{/* --- Tarjeta de Metadatos --- */}
				<CardDetail className="lg:col-span-2" title="Metadatos">
					<DetailItem
						label="Última Actualizacón"
						value={
							employee.updatedAt
								? `${new Date(
										employee.updatedAt
									).toLocaleDateString()} (${getRelativeTime(employee.updatedAt)})`
								: 'Sin Actualización'
						}
					/>
				</CardDetail>
			</DetailModalContent>
		</DetailModalWrapper>
	)
}
