import { memo } from 'react'
import { Icon } from '@/shared/ui/icon/Icon'
import { DetailModalWrapper } from '@/shared/ui/DescriptionList/DetailModalWrapper'
import { DetailModalHeader } from '@/shared/ui/DescriptionList/DetailModalHeader'
import { DetailModalContent } from '@/shared/ui/DescriptionList/DetailModalContent'
import { DetailItem } from '@/shared/ui/DescriptionList/DetailItem'
import { CardDetail } from '@/shared/ui/DescriptionList/CardDetail'
import { EvaluationHardwareModalTitle } from './EvaluationHardwareModalTitle'
import type { EvaluationHardwareDeviceDto } from '@/entities/devices/deviceEvaluation/domain/dto/EvaluationHardwareDashboard.dto'

interface DetailsEvaluationHardwareModalProps {
	device: EvaluationHardwareDeviceDto
	onClose: () => void
}

export const DetailsEvaluationHardwareModal = memo(
	({ device, onClose }: DetailsEvaluationHardwareModalProps) => {
		const {
			deviceId,
			employee: { name, lastName, userName },
			hardware: { computerName, disk, ipAddress, processor, ram, operatingSystem },
			location: { administrativeRegion, city, location, region, site, state },
			reasons,
			serial,
			status
		} = device

		return (
			<DetailModalWrapper>
				<DetailModalHeader onClose={onClose} url={`/form/device/edit/${deviceId}`}>
					<EvaluationHardwareModalTitle
						computerName={computerName ?? ''}
						status={status}
					/>
				</DetailModalHeader>
				<DetailModalContent>
					{/* --- Tarjeta de Información General del Equipo --- */}
					<CardDetail
						title="Información General del Equipo"
						icon={<Icon name="monitor" className="h-5 w-5" />}
					>
						<DetailItem label="Serial" value={serial} />
						<DetailItem label="Nombre de Equipo" value={computerName} />
						<DetailItem label="Dirección IP" value={ipAddress} />
					</CardDetail>
					{/* --- Tarjeta de Especificaciones de Hardware --- */}
					<CardDetail
						title="Especificaciones de Hardware"
						icon={<Icon name="cpu" className="h-5 w-5" />}
					>
						<DetailItem label="Disco Duro" value={disk} />
						<DetailItem label="Memoria RAM" value={ram} />
						<DetailItem label="Sistema Operativo" value={operatingSystem} />

						<DetailItem label="Procesador" value={processor} />
						{reasons && reasons.length > 0 && (
							<DetailItem label="Motivos de No Aptitud" value={reasons.join(', ')} />
						)}
					</CardDetail>
					{/* --- Tarjeta de Usuario --- */}
					{userName && (
						<CardDetail
							title="Usuario Asignado"
							icon={<Icon name="user" className="h-5 w-5" />}
						>
							<DetailItem label="Usuario" value={userName} />
							<DetailItem label="Nombre" value={`${name} ${lastName}`} />
							{/* {employee.email && <DetailItem label="Email" value={employee.email} />}
							<DetailItem
								label="Unidad Específica"
								value={employee?.unidad?.name || 'N/A'}
							/>
							{employee.cargo && (
								<DetailItem label="Cargo" value={employee.cargo?.name} />
							)}
							{unidadOrganizativaChain &&
								unidadOrganizativaChain.length > 0 &&
								unidadOrganizativaChain.map((level, index) => {
									const levelNum = index + 1
									const levelName = hierarchyLevelTranslations[levelNum]
									const label = `Jerarquía Nivel ${levelNum}${levelName ? ` (${levelName})` : ''}`

									return (
										<DetailItem
											key={`${level}-${index}`}
											label={label}
											value={level}
										/>
									)
								})} */}
						</CardDetail>
					)}
					{/* --- Tarjeta de Ubicación --- */}
					{location && (
						<CardDetail
							title="Ubicación"
							icon={<Icon name="mapPin" className="h-5 w-5" />}
						>
							<DetailItem
								label="Región Administrativa"
								value={administrativeRegion}
							/>
							<DetailItem label="Región" value={region} />
							<DetailItem label="Estado" value={state} />
							<DetailItem label="Ciudad" value={city} />
							<DetailItem label="Sitio" value={site} />
							<DetailItem label="Ubicación Detallada" value={location} />
						</CardDetail>
					)}
				</DetailModalContent>
			</DetailModalWrapper>
		)
	}
)

DetailsEvaluationHardwareModal.displayName = 'DetailsEvaluationHardwareModal'
