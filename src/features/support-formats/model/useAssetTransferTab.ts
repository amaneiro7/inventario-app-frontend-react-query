import { useCallback, useState } from 'react'
import { printHtmlDocument } from '@/features/delivery-act/lib/printHtmlDocument'
import { fetchDeviceById } from '../lib/fetchSupportEntities'
import {
	buildAssetTransferHtml,
	createEmptyAssetTransferData,
	mapDeviceToAssetTransferItem,
	type AssetTransferData,
	type AssetTransferItem
} from './buildAssetTransferHtml'
import { useAnalystDefaults } from './useAnalystDefaults'

export const useAssetTransferTab = () => {
	const analystDefaults = useAnalystDefaults()
	const [selectedDeviceId, setSelectedDeviceId] = useState('')
	const [isAddingDevice, setIsAddingDevice] = useState(false)
	const [fetchError, setFetchError] = useState('')
	const [formData, setFormData] = useState<AssetTransferData>(() =>
		createEmptyAssetTransferData(analystDefaults)
	)

	const handleAddFromInventory = useCallback(async () => {
		if (!selectedDeviceId) return
		setFetchError('')
		setIsAddingDevice(true)
		try {
			const device = await fetchDeviceById(selectedDeviceId)
			setFormData(prev => ({
				...prev,
				items: [...prev.items, mapDeviceToAssetTransferItem(device, prev.items.length)]
			}))
			setSelectedDeviceId('')
		} catch {
			setFetchError('No se pudo obtener el equipo del inventario.')
		} finally {
			setIsAddingDevice(false)
		}
	}, [selectedDeviceId])

	const handleAddManualItem = useCallback(() => {
		setFormData(prev => {
			const nextNumber = String(prev.items.length + 1).padStart(8, '0')
			return {
				...prev,
				items: [
					...prev.items,
					{
						numeroInventario: nextNumber,
						descripcion: '',
						marca: '',
						modelo: '',
						serial: ''
					}
				]
			}
		})
	}, [])

	const handleItemChange = useCallback(
		(index: number, field: keyof AssetTransferItem, value: string) => {
			setFormData(prev => ({
				...prev,
				items: prev.items.map((item, idx) =>
					idx === index ? { ...item, [field]: value } : item
				)
			}))
		},
		[]
	)

	const handleRemoveItem = useCallback((index: number) => {
		setFormData(prev => ({
			...prev,
			items: prev.items.filter((_, idx) => idx !== index)
		}))
	}, [])

	const handleReset = useCallback(() => {
		setSelectedDeviceId('')
		setFetchError('')
		setFormData(createEmptyAssetTransferData(analystDefaults))
	}, [analystDefaults])

	const handlePrint = useCallback(() => {
		printHtmlDocument(buildAssetTransferHtml(formData))
	}, [formData])

	return {
		isAddingDevice,
		fetchError,
		formData,
		selectedDeviceId,
		setSelectedDeviceId,
		setFormData,
		handleAddFromInventory,
		handleAddManualItem,
		handleItemChange,
		handleRemoveItem,
		handleReset,
		handlePrint
	}
}
