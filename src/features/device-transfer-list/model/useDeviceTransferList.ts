import { useCallback, useMemo, useState } from 'react'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { useGetAllDevicesInputSearch } from '@/entities/devices/devices/infra/hook/useGetAllDevicesInputSearch'
import { type DeviceBaseFilters } from '@/entities/devices/devices/application/createDeviceQueryParams'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { fetchDeviceById } from '@/features/support-formats/lib/fetchSupportEntities'
import { collectLinkedDevices, type SuggestedLinkedDevice } from './collectLinkedDevices'

interface UseDeviceTransferList {
	devices: DeviceDto['id'][]
	onAddDevice: (name: 'addDevice', value: string) => void
	onAddDevices?: (name: 'addDevices', value: string[]) => void
	onRemoveDevice: (name: 'removeDevice', value: string) => void
}

export const useDeviceTransferList = ({
	devices,
	onAddDevice,
	onAddDevices,
	onRemoveDevice
}: UseDeviceTransferList) => {
	const [inputValue, setInputValue] = useState('')
	const [debouncedSearch] = useDebounce(inputValue, 250)
	const [autoIncludePeripherals, setAutoIncludePeripherals] = useState(true)
	const [isFetchingLinked, setIsFetchingLinked] = useState(false)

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

	const handleInitialDeviceLoad = useCallback((device: DeviceDto) => {
		setLoadedDevicesCache(prevMap => {
			const existing = prevMap.get(device.id)
			if (existing && (existing.peripherals !== undefined || device.peripherals === undefined)) {
				return prevMap
			}
			const newMap = new Map(prevMap)
			newMap.set(device.id, device)
			return newMap
		})
	}, [])

	const searchDeviceItems = allDevices?.data
	const availableOptions = useMemo(
		() => searchDeviceItems?.filter(device => !devices.includes(device.id)) ?? [],
		[searchDeviceItems, devices]
	)

	const suggestedPeripherals = useMemo<SuggestedLinkedDevice[]>(
		() => collectLinkedDevices(devices, selectedDevicesData),
		[devices, selectedDevicesData]
	)

	const addDeviceIds = useCallback(
		(ids: string[]) => {
			if (ids.length === 0) return
			if (onAddDevices) {
				onAddDevices('addDevices', ids)
				return
			}
			for (const id of ids) {
				onAddDevice('addDevice', id)
			}
		},
		[onAddDevice, onAddDevices]
	)

	const handleAddDevice = useCallback(
		async (deviceId: string) => {
			const listItem = searchDeviceItems?.find(item => item.id === deviceId)
			if (!listItem) return

			if (!devices.includes(deviceId)) {
				setLoadedDevicesCache(prevMap => {
					const next = new Map(prevMap)
					if (!next.has(listItem.id)) {
						next.set(listItem.id, listItem)
					}
					return next
				})
				onAddDevice('addDevice', deviceId)
			}

			let fullDevice: DeviceDto = selectedDevicesData.get(deviceId) ?? listItem
			const needsFullFetch =
				fullDevice.peripherals === undefined && fullDevice.parentDevice === undefined

			if (needsFullFetch) {
				setIsFetchingLinked(true)
				try {
					fullDevice = await fetchDeviceById(deviceId)
					setLoadedDevicesCache(prevMap => new Map(prevMap).set(fullDevice.id, fullDevice))
				} catch {
					// Mantener el dispositivo agregado aunque falle la carga de relaciones
				} finally {
					setIsFetchingLinked(false)
				}
			}

			if (autoIncludePeripherals && fullDevice.peripherals?.length) {
				const selectedAfterAdd = new Set([...devices, deviceId])
				const peripheralIdsToAdd = fullDevice.peripherals
					.map(peripheral => peripheral.id)
					.filter(id => !selectedAfterAdd.has(id))

				addDeviceIds(peripheralIdsToAdd)
			}
		},
		[
			addDeviceIds,
			autoIncludePeripherals,
			devices,
			onAddDevice,
			searchDeviceItems,
			selectedDevicesData
		]
	)

	const handleAddSuggestedPeripheral = useCallback(
		(peripheralId: string) => {
			if (devices.includes(peripheralId)) return
			onAddDevice('addDevice', peripheralId)
		},
		[devices, onAddDevice]
	)

	const handleAddAllSuggestedPeripherals = useCallback(() => {
		const ids = suggestedPeripherals
			.map(item => item.id)
			.filter(id => !devices.includes(id))
		addDeviceIds(ids)
	}, [suggestedPeripherals, devices, addDeviceIds])

	const handleRemoveDevice = useCallback(
		(deviceId: string) => {
			onRemoveDevice('removeDevice', deviceId)
		},
		[onRemoveDevice]
	)

	return {
		loading,
		isFetchingLinked,
		missingInitialIds,
		availableOptions,
		inputValue,
		selectedDevicesData,
		suggestedPeripherals,
		autoIncludePeripherals,
		setAutoIncludePeripherals,
		setInputValue,
		handleInitialDeviceLoad,
		handleAddDevice,
		handleAddSuggestedPeripheral,
		handleAddAllSuggestedPeripherals,
		handleRemoveDevice
	}
}
