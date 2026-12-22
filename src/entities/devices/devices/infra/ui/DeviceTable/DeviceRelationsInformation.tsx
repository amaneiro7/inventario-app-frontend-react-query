import { Link } from 'react-router-dom'
import { ExternalLink, Link2, Monitor } from 'lucide-react'
import { CardDetail } from '@/shared/ui/DescriptionList/CardDetail'
import { DetailItem } from '@/shared/ui/DescriptionList/DetailItem'
import { Badge } from '@/shared/ui/Badge'
import { type DeviceDto } from '../../../domain/dto/Device.dto'

interface DeviceRelationsInformationProps {
	device: DeviceDto
	onClose: () => void
}

export const DeviceRelationsInformation = ({
	device,
	onClose
}: DeviceRelationsInformationProps) => {
	const { parentDevice, peripherals } = device
	const hasPeripherals = Boolean(peripherals && peripherals.length > 0)

	if (!parentDevice && !hasPeripherals) {
		return null
	}

	return (
		<>
			{parentDevice && (
				<CardDetail title="Equipo Principal" icon={<Link2 className="h-5 w-5" />}>
					<DetailItem
						label="Serial"
						value={
							<Link
								to={`/form/device/edit/${parentDevice.id}`}
								onClick={onClose}
								className="text-azul dark:text-azul-300 inline-flex items-center gap-1 font-medium hover:underline"
							>
								<span>{parentDevice.serial || parentDevice.id}</span>
								<ExternalLink className="h-3.5 w-3.5 shrink-0" />
							</Link>
						}
					/>
					<DetailItem label="Activo" value={parentDevice.activo} />
					<DetailItem label="Categoría" value={parentDevice.category?.name} />
					<DetailItem label="Estado" value={parentDevice.status?.name} />
				</CardDetail>
			)}

			{hasPeripherals && peripherals && (
				<CardDetail
					title={`Periféricos Vinculados (${peripherals.length})`}
					icon={<Monitor className="h-5 w-5" />}
				>
					<ul className="divide-border divide-y">
						{peripherals.map(peripheral => (
							<li
								key={peripheral.id}
								className="flex flex-wrap items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"
							>
								<div className="min-w-0">
									<Link
										to={`/form/device/edit/${peripheral.id}`}
										onClick={onClose}
										className="text-azul dark:text-azul-300 inline-flex items-center gap-1 text-xs font-semibold hover:underline"
									>
										<span>{peripheral.serial || peripheral.id}</span>
										<ExternalLink className="h-3 w-3 shrink-0" />
									</Link>
									<p className="text-muted-foreground text-xs">
										{[
											peripheral.category?.name,
											peripheral.activo ? `Activo: ${peripheral.activo}` : undefined
										]
											.filter(Boolean)
											.join(' · ')}
									</p>
								</div>
								{peripheral.status?.name && (
									<Badge variant="outline" className="text-[10px]">
										{peripheral.status.name}
									</Badge>
								)}
							</li>
						))}
					</ul>
				</CardDetail>
			)}
		</>
	)
}
