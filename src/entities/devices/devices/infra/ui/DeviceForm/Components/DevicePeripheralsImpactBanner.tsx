import { memo } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Icon } from '@/shared/ui/icon/Icon'
import { DeviceParentDevice } from '@/entities/devices/devices/domain/value-object/DeviceParentDevice'
import { type DefaultDevice } from '@/entities/devices/devices/infra/reducers/devicesFormReducer'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { type FormMode } from '@/shared/lib/hooks/useGetFormMode'

interface DevicePeripheralsImpactBannerProps {
	mode: FormMode
	formData: DefaultDevice
	initialData?: DefaultDevice
	deviceData?: DeviceDto
}

export const DevicePeripheralsImpactBanner = memo(
	({ mode, formData, initialData, deviceData }: DevicePeripheralsImpactBannerProps) => {
		const initialIds = new Set(initialData?.peripheralIds ?? [])
		const currentIds = new Set(formData.peripheralIds ?? [])
		const addedCount = [...currentIds].filter(id => !initialIds.has(id)).length
		const removedCount = [...initialIds].filter(id => !currentIds.has(id)).length

		if (mode === 'edit') {
			const initialPeripherals = deviceData?.peripherals ?? []
			const currentPeripheralCount = formData.peripheralIds?.length ?? 0
			const isBlockedStatus = DeviceParentDevice.isBlockedStatus(formData.statusId)

			if (initialPeripherals.length > 0 && isBlockedStatus) {
				const serialList = initialPeripherals.map(item => item.serial || item.id).join(', ')
				return (
					<Alert className="border-amber-300 bg-amber-50 text-amber-900">
						<Icon name="alertTriangle" className="h-4 w-4 text-amber-700!" />
						<AlertTitle>Los periféricos vinculados quedarán desconectados</AlertTitle>
						<AlertDescription>
							Al cambiar el estatus de este equipo, se desvincularán{' '}
							<strong>{initialPeripherals.length}</strong> periférico(s) ({serialList}) y
							conservarán su estatus y ubicación actuales. Si también deben retirarse,
							recuerda actualizar cada uno.
						</AlertDescription>
					</Alert>
				)
			}

			const employeeChanged = formData.employeeId !== (initialData?.employeeId ?? '')
			const locationChanged = formData.locationId !== (initialData?.locationId ?? '')

			if (currentPeripheralCount > 0 && (employeeChanged || locationChanged)) {
				return (
					<Alert className="border-sky-300 bg-sky-50 text-sky-900">
						<Icon name="info" className="h-4 w-4 text-sky-700!" />
						<AlertTitle>Reasignación en cascada de periféricos</AlertTitle>
						<AlertDescription>
							Este equipo tiene <strong>{currentPeripheralCount}</strong> periférico(s)
							vinculado(s). Al guardar, también se actualizará automáticamente su empleado
							y/o ubicación para coincidir con este equipo.
						</AlertDescription>
					</Alert>
				)
			}
		}

		if (addedCount > 0 || removedCount > 0) {
			const parts: string[] = []
			if (addedCount > 0) parts.push(`se vinculará(n) ${addedCount}`)
			if (removedCount > 0) parts.push(`se desvinculará(n) ${removedCount}`)

			return (
				<Alert className="border-slate-300 bg-slate-50 text-slate-800">
					<Icon name="info" className="h-4 w-4 text-slate-600!" />
					<AlertTitle>Cambios en periféricos al guardar</AlertTitle>
					<AlertDescription>
						Al guardar este equipo, {parts.join(' y ')} periférico(s).
					</AlertDescription>
				</Alert>
			)
		}

		return null
	}
)

DevicePeripheralsImpactBanner.displayName = 'DevicePeripheralsImpactBanner'
