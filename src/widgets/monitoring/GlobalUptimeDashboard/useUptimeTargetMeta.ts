import { useMemo } from 'react'
import { useQueries } from '@tanstack/react-query'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { deviceUrl } from '@/entities/devices/devices/domain/entity/baseUrl'
import { useGetAllDeviceMonitorings } from '@/entities/devices/deviceMonitoring/infra/hook/useGetAllDeviceMonitoring'
import { useGetAllLocationMonitorings } from '@/entities/locations/locationMonitoring/infra/hook/useGetAllLocationMonitoring'
import { fetching } from '@/shared/api/api'

export interface TargetMeta {
	label: string
	detailId: string
}

interface UptimeTargetRef {
	targetId: string
	targetLabel?: string
	targetName?: string
	name?: string
}

export function resolveUptimeTargetDisplay(
	item: UptimeTargetRef,
	targetMetaById: Map<string, TargetMeta>
): { displayLabel: string; detailId: string } {
	const meta = targetMetaById.get(item.targetId)
	const displayLabel =
		item.targetLabel ?? item.targetName ?? item.name ?? meta?.label ?? item.targetId
	const detailId = meta?.detailId ?? item.targetId
	return { displayLabel, detailId }
}

export function useDeviceUptimeTargetMeta(targetIds: string[]): Map<string, TargetMeta> {
	const { deviceMonitorings } = useGetAllDeviceMonitorings({ pageSize: 100 })

	const monitoringMetaById = useMemo(() => {
		const map = new Map<string, TargetMeta>()
		for (const item of deviceMonitorings?.data ?? []) {
			const label =
				item.computerName ||
				[item.ipAddress, item.location?.name].filter(Boolean).join(' · ') ||
				item.deviceId
			const meta: TargetMeta = { label, detailId: item.deviceId }
			map.set(item.id, meta)
			if (item.deviceId) {
				map.set(item.deviceId, meta)
			}
		}
		return map
	}, [deviceMonitorings])

	const missingTargetIds = useMemo(
		() => targetIds.filter(id => !monitoringMetaById.has(id)),
		[targetIds, monitoringMetaById]
	)

	const deviceQueries = useQueries({
		queries: missingTargetIds.map(id => ({
			queryKey: ['uptime-device-target', id],
			queryFn: () => fetching<DeviceDto>({ url: `${deviceUrl}/${id}`, method: 'GET' }),
			staleTime: 5 * 60 * 1000,
			retry: false
		}))
	})

	return useMemo(() => {
		const map = new Map(monitoringMetaById)
		missingTargetIds.forEach((id, index) => {
			const device = deviceQueries[index]?.data
			if (!device) return
			const hostname = device.computer?.computerName?.trim()
			const ip = device.computer?.ipAddress?.trim()
			const label = hostname || [device.serial, ip].filter(Boolean).join(' · ') || device.id
			map.set(id, { label, detailId: device.id })
		})
		return map
	}, [monitoringMetaById, missingTargetIds, deviceQueries])
}

export function useLocationUptimeTargetMeta(): Map<string, TargetMeta> {
	const { locationMonitorings } = useGetAllLocationMonitorings({ pageSize: 100 })

	return useMemo(() => {
		const map = new Map<string, TargetMeta>()
		for (const item of locationMonitorings?.data ?? []) {
			const label = [item.name, item.subnet].filter(Boolean).join(' · ') || item.locationId
			const meta: TargetMeta = { label, detailId: item.locationId }
			map.set(item.id, meta)
			if (item.locationId) {
				map.set(item.locationId, meta)
			}
		}
		return map
	}, [locationMonitorings])
}
