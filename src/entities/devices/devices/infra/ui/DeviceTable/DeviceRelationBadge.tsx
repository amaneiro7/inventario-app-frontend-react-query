import { memo } from 'react'
import { Link2, Monitor } from 'lucide-react'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'

interface DeviceRelationBadgeProps {
	device: DeviceDto
}

export const DeviceRelationBadge = memo(({ device }: DeviceRelationBadgeProps) => {
	const { peripherals, parentDevice, parentDeviceId } = device

	if (peripherals && peripherals.length > 0) {
		const summary = peripherals
			.map(item => [item.category?.name, item.serial || item.id].filter(Boolean).join(': '))
			.join(', ')

		return (
			<span
				title={`Periféricos vinculados (${peripherals.length}): ${summary}`}
				className="border-azul/20 bg-azul/10 text-azul dark:border-azul-400/35 dark:bg-azul-500/20 dark:text-azul-200 inline-flex shrink-0 items-center gap-0.5 rounded-full border px-1.5 py-0.5 text-[10px] font-semibold"
			>
				<Monitor className="h-3 w-3 shrink-0" />
				<span>+{peripherals.length}</span>
			</span>
		)
	}

	if (parentDevice || parentDeviceId) {
		const parentLabel = parentDevice?.serial ?? parentDeviceId

		return (
			<span
				title={`Vinculado a equipo principal: ${parentLabel}`}
				className="inline-flex shrink-0 items-center rounded-full border border-sky-200 bg-sky-100 p-1 text-sky-800 dark:border-sky-500/35 dark:bg-sky-500/20 dark:text-sky-200"
			>
				<Link2 className="h-3 w-3 shrink-0" />
			</span>
		)
	}

	return null
})

DeviceRelationBadge.displayName = 'DeviceRelationBadge'
