import { useCallback, useMemo, useState } from 'react'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { useGetAllDevicesInputSearch } from '@/entities/devices/devices/infra/hook/useGetAllDevicesInputSearch'
import { type DeviceBaseFilters } from '@/entities/devices/devices/application/createDeviceQueryParams'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'

export interface SuggestedPeripheralItem {
	id: string
	serial: string
	categoryName: string
	parentSerial: string
}

interface UseDeviceTransferList {
	devices: DeviceDto['id'][]
	onAddDevice: (name: 'addDevice', value: string) => void
	onRemoveDevice: (name: 'removeDevice', value: string) => void
}

export const useDeviceTransferList = ({
	devices,
	onAddDevice,
	onRemoveDevice
}: UseDeviceTransferList) => {
	const [inputValue, setInputValue] = useState('')
	const [debouncedSearch] = useDebounce(inputValue, 250)

	const [loadedDevicesCache, setLoadedDevicesCache] = useState<Map<string, DeviceDto>>(
		() => new Map()
	)

	const query: DeviceBaseFilters = useMemo(() => {
		return {
			...(debouncedSearch ? { id: undefined, serial: debouncedSearch } : { pageSize: 10 }),
			orderBy: 'categoryId'
		}
	}, [debouncedSearch])

	const { data: allDevices, isLoading: loading } = useGetAllDevicesInputSearch(query)

	const selectedDevicesData = useMemo(() => {
		const combined = new Map(loadedDevicesCache)
		if (allDevices?.data) {
			for (const device of allDevices.data) {
				if (!combined.has(device.id)) {
					combined.set(device.id, device)
				}
			}
		}
		return combined
	}, [loadedDevicesCache, allDevices])

	const missingInitialIds = useMemo(() => {
		return devices.filter(id => !selectedDevicesData.has(id))
	}, [devices, selectedDevicesData])

	// Callback para que los loaders actualicen el caché.
	const handleInitialDeviceLoad = useCallback((device: DeviceDto) => {
		setLoadedDevicesCache(prevMap => {
			if (prevMap.has(device.id)) {
				return prevMap
			}
			const newMap = new Map(prevMap)
			newMap.set(device.id, device)
			return newMap
		})
	}, [])

	const availableOptions = useMemo(
		() => allDevices?.data?.filter(device => !devices.includes(device.id)) ?? [],
		[allDevices, devices]
	)

	const suggestedPeripherals = useMemo<SuggestedPeripheralItem[]>(() => {
		const seen = new Set<string>()
		const suggestions: SuggestedPeripheralItem[] = []

		for (const deviceId of devices) {
			const device = selectedDevicesData.get(deviceId)
			if (!device?.peripherals?.length) continue

			const parentSerial = device.serial || device.id
			for (const peripheral of device.peripherals) {
				if (devices.includes(peripheral.id) || seen.has(peripheral.id)) continue
				seen.add(peripheral.id)
				suggestions.push({
					id: peripheral.id,
					serial: peripheral.serial || peripheral.id,
					categoryName: peripheral.category?.name ?? 'Periférico',
					parentSerial
				})
			}
		}

		return suggestions
	}, [devices, selectedDevicesData])

	const handleAddDevice = useCallback(
		(deviceId: string) => {
			const deviceToAdd = allDevices?.data?.find(d => d.id === deviceId)
			if (deviceToAdd) {
				setLoadedDevicesCache(prevMap => new Map(prevMap).set(deviceToAdd.id, deviceToAdd))
				onAddDevice('addDevice', deviceId)
			}
		},
		[onAddDevice, allDevices?.data]
	)

	const handleAddSuggestedPeripheral = useCallback(
		(peripheralId: string) => {
			if (devices.includes(peripheralId)) return
			onAddDevice('addDevice', peripheralId)
		},
		[devices, onAddDevice]
	)

	const handleAddAllSuggestedPeripherals = useCallback(() => {
		for (const item of suggestedPeripherals) {
			if (!devices.includes(item.id)) {
				onAddDevice('addDevice', item.id)
			}
		}
	}, [suggestedPeripherals, devices, onAddDevice])

	const handleRemoveDevice = useCallback(
		(deviceId: string) => {
			onRemoveDevice('removeDevice', deviceId)
		},
		[onRemoveDevice]
	)

	return {
		loading,
		missingInitialIds,
		availableOptions,
		inputValue,
		selectedDevicesData,
		suggestedPeripherals,
		setInputValue,
		handleInitialDeviceLoad,
		handleAddDevice,
		handleAddSuggestedPeripheral,
		handleAddAllSuggestedPeripherals,
		handleRemoveDevice
	}
}
