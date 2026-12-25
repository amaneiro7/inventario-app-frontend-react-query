import { useCallback, useState } from 'react'
import { printHtmlDocument } from '@/features/delivery-act/lib/printHtmlDocument'
import {
	buildInstallationControlHtml,
	createEmptyInstallationControlData,
	mapEmployeeToInstallationControlData,
	type InstallationControlData
} from '@/features/delivery-act/model/buildInstallationControlHtml'
import { fetchEmployeeById } from '../lib/fetchSupportEntities'
import { useAnalystDefaults } from './useAnalystDefaults'

export const useInstallationControlTab = () => {
	const { nombre: analystName } = useAnalystDefaults()
	const [selectedEmployeeId, setSelectedEmployeeId] = useState('')
	const [isFetchingEmployee, setIsFetchingEmployee] = useState(false)
	const [fetchError, setFetchError] = useState('')
	const [formData, setFormData] = useState<InstallationControlData>(() =>
		createEmptyInstallationControlData(analystName)
	)

	const handleSelectEmployee = useCallback(
		async (_name: string, value: string | number) => {
			const id = String(value ?? '').trim()
			setSelectedEmployeeId(id)
			setFetchError('')
			if (!id) return

			setIsFetchingEmployee(true)
			try {
				const employee = await fetchEmployeeById(id)
				setFormData(
					mapEmployeeToInstallationControlData({
						employee,
						deliveredBy: analystName
					})
				)
			} catch {
				setFetchError(
					'No se pudo cargar la información completa del empleado seleccionado.'
				)
			} finally {
				setIsFetchingEmployee(false)
			}
		},
		[analystName]
	)

	const handleReset = useCallback(() => {
		setSelectedEmployeeId('')
		setFetchError('')
		setFormData(createEmptyInstallationControlData(analystName))
	}, [analystName])

	const handlePrint = useCallback(() => {
		printHtmlDocument(buildInstallationControlHtml(formData))
	}, [formData])

	return {
		formData,
		setFormData,
		selectedEmployeeId,
		isFetchingEmployee,
		fetchError,
		handleSelectEmployee,
		handleReset,
		handlePrint
	}
}
