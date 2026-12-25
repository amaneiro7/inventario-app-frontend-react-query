import { useCallback, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { queryClient } from '@/shared/lib/queryClient'
import { type ModalRef } from '@/shared/ui/Modal/Modal'
import { AppSettingsUpdater } from '../../application/AppSettingsUpdater'
import { type AppSettingsDto } from '../../domain/dto/AppSettings.dto'
import { type SettingsTypeEnum } from '../../domain/value-object/AppSettingsType'
import { appSettingsFormReducer, initialAppSettingsState } from '../reducers/AppSettingsFormReducer'
import { AppSettingsHttpRepository } from '../service/AppSettingsHttpRepository'
import { useGetAllAppSettings } from './useGetAllAppSettings'

const formId = 'app-settings-form'

export function useUpdateAppSettings() {
	const events = useAuthStore(state => state.events)
	const [submitError, setSubmitError] = useState<string | null>(null)
	const saveDialogRef = useRef<ModalRef>(null)

	const handleOpen = () => {
		saveDialogRef.current?.handleOpen()
	}
	const handleClose = useCallback(() => {
		saveDialogRef.current?.handleClose()
	}, [])

	const repository = useMemo(() => new AppSettingsHttpRepository(), [])
	const updateSettings = useMemo(() => new AppSettingsUpdater(repository), [repository])

	const updateMutation = useMutation({
		mutationFn: (changedSettings: AppSettingsDto[]) =>
			updateSettings.updateMultiple(changedSettings),
		onMutate: () => {
			events.notify({ type: 'loading' })
		},
		onSuccess: result => {
			void queryClient.invalidateQueries({ queryKey: ['appSettings'] })
			events.notify({ type: 'success', message: result.message })
		},
		onError: error => {
			const errorMessage = error instanceof Error ? error.message : String(error)
			events.notify({ type: 'error', message: errorMessage })
		}
	})

	const { data: initialSettings, isLoading } = useGetAllAppSettings()
	const [{ errors, settings }, dispatch] = useReducer(
		appSettingsFormReducer,
		initialAppSettingsState
	)

	useLayoutEffect(() => {
		if (initialSettings) {
			dispatch({
				type: 'init',
				payload: { settings: structuredClone(initialSettings) }
			})
		}
	}, [initialSettings])

	const hasChanges = useMemo(() => {
		if (!initialSettings || !settings) {
			return false
		}

		const originalSettingsMap = new Map(initialSettings.map(s => [s.key, s.value]))

		return settings.some(currentSetting => {
			const originalValue = originalSettingsMap.get(currentSetting.key)
			return originalValue !== undefined && currentSetting.value !== originalValue
		})
	}, [settings, initialSettings])

	const resetForm = useCallback(() => {
		dispatch({
			type: 'reset',
			payload: { settings: structuredClone(initialSettings ?? []) }
		})
	}, [initialSettings])

	const handleChange = useCallback((key: string, value: string, type: SettingsTypeEnum) => {
		dispatch({ type: 'update_setting_value', payload: { key, value, type } })
	}, [])

	const handleSubmit = useCallback(
		async (event: React.FormEvent) => {
			event.preventDefault()
			event.stopPropagation()
			setSubmitError(null)

			const hasErrors = Object.values(errors).some(error => error !== '')
			if (hasErrors) {
				setSubmitError(
					'El formulario contiene errores. Por favor, revísalos antes de guardar.'
				)
				return
			}

			const originalSettingsMap = new Map(initialSettings?.map(s => [s.key, s.value]))

			const changedSettings = settings.filter(currentSetting => {
				const originalValue = originalSettingsMap.get(currentSetting.key)
				return (
					currentSetting.isEditable &&
					originalValue !== undefined &&
					currentSetting.value !== originalValue
				)
			})

			if (changedSettings.length === 0) {
				return
			}

			try {
				await updateMutation.mutateAsync(changedSettings)
			} catch (error) {
				const message =
					error instanceof Error ? error.message : 'Ha ocurrido un error inesperado.'
				setSubmitError(message)
			} finally {
				handleClose()
			}
		},
		[settings, errors, updateMutation, initialSettings, handleClose]
	)

	const getGroupSettings = (group: string) => settings.filter(s => s.group === group)

	return {
		settings,
		errors,
		isLoading,
		isSubmitting: updateMutation.isPending,
		hasChanges,
		formId,
		saveDialogRef,
		submitError,
		handleOpen,
		handleClose,
		getGroupSettings,
		resetForm,
		handleSubmit,
		handleChange
	}
}
