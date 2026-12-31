import { useCallback, useMemo, useRef, useState } from 'react'
import { useGetAllDevicesInputSearch } from '@/entities/devices/devices/infra/hook/useGetAllDevicesInputSearch'
import {
	buildBulkExcelFormData,
	buildBulkJsonPayload,
	MAX_TODO_BULK_ITEMS,
	type BulkTodoFormValues,
	validateBulkTodoForm
} from '@/entities/todo/domain/todo.types'
import { filterDevicesByAllowedCategories } from '@/entities/todo/domain/todoScope'
import { useCreateTodoBulkMutation } from '@/entities/todo/infra/useTodoQueries'
import { isCategoryAllowed } from '@/features/auth/lib/allowedCategories'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import type { ModalRef } from '@/shared/ui/Modal/Modal'
import type { PreselectedBulkDevice } from '../ui/TodoBulkModal'
import {
	appendBulkPlaceholder,
	buildBulkVisibilityOptions,
	INITIAL_BULK_FORM,
	resolveBulkSubmitErrorTitle
} from './todoBulkHelpers'
import { useTodoScopeOptions } from './useTodoScopeOptions'

interface UseTodoBulkModalProps {
	open: boolean
	canCreateTeam: boolean
	canAssign: boolean
	preselectedDevices: PreselectedBulkDevice[]
	onClose: () => void
}

export function useTodoBulkModal({
	open,
	canCreateTeam,
	canAssign,
	preselectedDevices,
	onClose
}: UseTodoBulkModalProps) {
	const dialogRef = useRef<ModalRef>(null)
	const {
		user,
		allowedCategoryIds,
		isAdmin,
		userUnidadId,
		isResolvingUserUnidad,
		canUseTeamVisibility,
		priorityOptions,
		unidadOptions,
		userOptions
	} = useTodoScopeOptions()

	const allowedPreselectedDevices = useMemo(
		() =>
			preselectedDevices.filter(
				item => !item.categoryId || isCategoryAllowed(item.categoryId, allowedCategoryIds)
			),
		[preselectedDevices, allowedCategoryIds]
	)

	const hasExcludedPreselected = allowedPreselectedDevices.length < preselectedDevices.length
	const hasTruncatedPreselected = allowedPreselectedDevices.length > MAX_TODO_BULK_ITEMS

	const [formValues, setFormValues] = useState<BulkTodoFormValues>(() => {
		const hasSyncUnit = isAdmin || Boolean(user?.employee?.unidadId)
		return {
			...INITIAL_BULK_FORM,
			visibility: canCreateTeam && hasSyncUnit ? 'equipo' : canAssign ? 'asignada' : 'equipo',
			unidadId: !isAdmin && user?.employee?.unidadId ? user.employee.unidadId : '',
			deviceIds: allowedPreselectedDevices.slice(0, MAX_TODO_BULK_ITEMS).map(d => d.id)
		}
	})
	const [formError, setFormError] = useState<string | null>(null)
	const [formErrorTitle, setFormErrorTitle] = useState<string>('Revisa los datos')
	const [deviceSearch, setDeviceSearch] = useState('')
	const [debouncedDeviceSearch] = useDebounce(deviceSearch, 250)
	const [selectedDeviceLabels, setSelectedDeviceLabels] = useState<Map<string, string>>(() => {
		const initialLabels = new Map<string, string>()
		for (const item of allowedPreselectedDevices.slice(0, MAX_TODO_BULK_ITEMS)) {
			initialLabels.set(item.id, item.label)
		}
		return initialLabels
	})

	const devicesQuery = useGetAllDevicesInputSearch(
		{
			serial: debouncedDeviceSearch || undefined,
			pageSize: 15
		},
		{ enabled: open && formValues.mode === 'json' }
	)

	const bulkMutation = useCreateTodoBulkMutation()

	const effectiveVisibility: 'equipo' | 'asignada' =
		!canUseTeamVisibility && formValues.visibility === 'equipo' && canAssign
			? 'asignada'
			: formValues.visibility

	const defaultScopedUnidadId = !isAdmin && userUnidadId ? userUnidadId : ''
	const effectiveUnidadId =
		formValues.unidadId || (effectiveVisibility === 'equipo' ? defaultScopedUnidadId : '')

	const visibilityOptions = useMemo(
		() =>
			buildBulkVisibilityOptions({
				canCreateTeam,
				canAssign,
				canUseTeamVisibility
			}),
		[canCreateTeam, canAssign, canUseTeamVisibility]
	)

	const isAtDeviceLimit = formValues.deviceIds.length >= MAX_TODO_BULK_ITEMS

	const toggleDeviceSelection = useCallback(
		(id: string, label: string) => {
			const exists = formValues.deviceIds.includes(id)
			if (!exists && formValues.deviceIds.length >= MAX_TODO_BULK_ITEMS) {
				setFormErrorTitle(`Límite máximo alcanzado (${MAX_TODO_BULK_ITEMS})`)
				setFormError(
					`Solo puedes incluir un máximo de ${MAX_TODO_BULK_ITEMS} equipos por lote masivo.`
				)
				return
			}
			setFormError(null)
			setFormErrorTitle('Revisa los datos')
			setFormValues(prev => {
				const alreadySelected = prev.deviceIds.includes(id)
				return {
					...prev,
					deviceIds: alreadySelected
						? prev.deviceIds.filter(item => item !== id)
						: [...prev.deviceIds, id]
				}
			})
			setSelectedDeviceLabels(prev => {
				const next = new Map(prev)
				next.set(id, label)
				return next
			})
		},
		[formValues.deviceIds]
	)

	const appendPlaceholder = useCallback((placeholder: string) => {
		setFormValues(prev => ({
			...prev,
			titleTemplate: appendBulkPlaceholder(prev.titleTemplate, placeholder)
		}))
	}, [])

	const handleSubmit = useCallback(
		async (event: React.FormEvent<HTMLFormElement>) => {
			event.preventDefault()
			const resolvedValues: BulkTodoFormValues = {
				...formValues,
				visibility: effectiveVisibility,
				unidadId: effectiveUnidadId
			}
			if (!canUseTeamVisibility && resolvedValues.visibility === 'equipo') {
				setFormErrorTitle('Acceso denegado por jerarquía de unidad')
				setFormError(
					'No tienes una unidad asignada. Solo usuarios con unidad o administradores pueden generar lotes con visibilidad de equipo.'
				)
				return
			}
			const validationError = validateBulkTodoForm(resolvedValues)
			if (validationError) {
				setFormErrorTitle('Revisa los datos')
				setFormError(validationError)
				return
			}
			setFormError(null)
			setFormErrorTitle('Revisa los datos')
			try {
				if (resolvedValues.mode === 'excel') {
					await bulkMutation.mutateAsync({
						mode: 'excel',
						formData: buildBulkExcelFormData(resolvedValues)
					})
				} else {
					await bulkMutation.mutateAsync({
						mode: 'json',
						payload: buildBulkJsonPayload(resolvedValues)
					})
				}
				onClose()
			} catch (err) {
				setFormErrorTitle(resolveBulkSubmitErrorTitle(err, formValues.mode))
				setFormError(err instanceof Error ? err.message : 'No se pudo generar el lote.')
			}
		},
		[
			formValues,
			effectiveVisibility,
			effectiveUnidadId,
			canUseTeamVisibility,
			bulkMutation,
			onClose
		]
	)

	const searchedDevices = useMemo(
		() => filterDevicesByAllowedCategories(devicesQuery.data?.data ?? [], allowedCategoryIds),
		[devicesQuery.data?.data, allowedCategoryIds]
	)

	return {
		dialogRef,
		allowedCategoryIds,
		isAdmin,
		userUnidadId,
		isResolvingUserUnidad,
		priorityOptions,
		unidadOptions,
		userOptions,
		visibilityOptions,
		formValues,
		setFormValues,
		effectiveVisibility,
		effectiveUnidadId,
		hasExcludedPreselected,
		hasTruncatedPreselected,
		isAtDeviceLimit,
		selectedDeviceLabels,
		deviceSearch,
		setDeviceSearch,
		isSearchingDevices: devicesQuery.isLoading,
		searchedDevices,
		formError,
		formErrorTitle,
		isSubmitting: bulkMutation.isPending,
		toggleDeviceSelection,
		appendPlaceholder,
		handleSubmit
	}
}
