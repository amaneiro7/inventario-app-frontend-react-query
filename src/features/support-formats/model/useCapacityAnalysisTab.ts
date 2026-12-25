import { useCallback, useState } from 'react'
import { printHtmlDocument } from '@/features/delivery-act/lib/printHtmlDocument'
import { fetchDeviceById, fetchEmployeeById } from '../lib/fetchSupportEntities'
import {
	buildCapacityAnalysisHtml,
	createEmptyCapacityAnalysisData,
	mapDeviceToCurrentHardware,
	mapEmployeeToCapacityAnalysisPatch,
	type CapacityAnalysisData
} from './buildCapacityAnalysisHtml'
import { useAnalystDefaults } from './useAnalystDefaults'

export const useCapacityAnalysisTab = () => {
	const { nombre: analystName } = useAnalystDefaults()
	const [selectedEmployeeId, setSelectedEmployeeId] = useState('')
	const [selectedDeviceId, setSelectedDeviceId] = useState('')
	const [isLoadingLookup, setIsLoadingLookup] = useState(false)
	const [fetchError, setFetchError] = useState('')
	const [formData, setFormData] = useState<CapacityAnalysisData>(() =>
		createEmptyCapacityAnalysisData(analystName)
	)

	const handleSelectEmployee = useCallback(async (_name: string, value: string | number) => {
		const id = String(value ?? '').trim()
		setSelectedEmployeeId(id)
		setFetchError('')
		if (!id) return

		setIsLoadingLookup(true)
		try {
			const employee = await fetchEmployeeById(id)
			const patch = mapEmployeeToCapacityAnalysisPatch(employee)
			setFormData(prev => ({
				...prev,
				usuarioNombre: patch.usuarioNombre,
				usuarioUnidad: patch.usuarioUnidad,
				...(patch.equipoActual
					? {
							equipoActual: {
								...prev.equipoActual,
								...patch.equipoActual
							}
						}
					: {})
			}))
		} catch {
			setFetchError('No se pudo cargar la información del usuario seleccionado.')
		} finally {
			setIsLoadingLookup(false)
		}
	}, [])

	const handleSelectDevice = useCallback(async (_name: string, value: string | number) => {
		const id = String(value ?? '').trim()
		setSelectedDeviceId(id)
		setFetchError('')
		if (!id) return

		setIsLoadingLookup(true)
		try {
			const device = await fetchDeviceById(id)
			setFormData(prev => ({
				...prev,
				equipoActual: {
					...prev.equipoActual,
					...mapDeviceToCurrentHardware(device)
				}
			}))
		} catch {
			setFetchError('No se pudo cargar la información del equipo seleccionado.')
		} finally {
			setIsLoadingLookup(false)
		}
	}, [])

	const handleReset = useCallback(() => {
		setSelectedEmployeeId('')
		setSelectedDeviceId('')
		setFetchError('')
		setFormData(createEmptyCapacityAnalysisData(analystName))
	}, [analystName])

	const handlePrint = useCallback(() => {
		printHtmlDocument(buildCapacityAnalysisHtml(formData))
	}, [formData])

	return {
		formData,
		setFormData,
		selectedEmployeeId,
		selectedDeviceId,
		isLoadingLookup,
		fetchError,
		handleSelectEmployee,
		handleSelectDevice,
		handleReset,
		handlePrint
	}
}
