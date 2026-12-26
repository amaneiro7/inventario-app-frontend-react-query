import { useMemo } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { queryClient } from '@/shared/lib/queryClient'
import {
	DeviceImportApplier,
	DeviceImportPreviewer,
	ImportAliasDeleter,
	ImportAliasLister,
	ImportAliasSaver
} from '../application/DeviceImportUseCases'
import type {
	ApplyDeviceImportParams,
	ImportAliasEntityType,
	InlineImportAlias,
	PreviewDeviceImportParams
} from '../domain/deviceImport.types'
import { DeviceImportHttpRepository } from './service/DeviceImportHttpRepository'

export const DEVICE_IMPORT_QUERY_KEYS = {
	allAliases: ['device-import', 'aliases'] as const,
	aliases: (entityType?: ImportAliasEntityType) =>
		['device-import', 'aliases', entityType ?? 'ALL'] as const
}

function useNotify() {
	const events = useAuthStore(state => state.events)
	return useMemo(
		() => ({
			success: (message: string) => events.notify({ type: 'success', message }),
			error: (error: unknown) => {
				const message =
					error instanceof Error ? error.message : 'Ocurrió un error inesperado.'
				events.notify({ type: 'error', message })
			}
		}),
		[events]
	)
}

export function useImportAliases(entityType?: ImportAliasEntityType, enabled = true) {
	const lister = useMemo(() => new ImportAliasLister(new DeviceImportHttpRepository()), [])
	return useQuery({
		queryKey: DEVICE_IMPORT_QUERY_KEYS.aliases(entityType),
		queryFn: () => lister.execute(entityType),
		enabled
	})
}

export function usePreviewDeviceImport() {
	const notify = useNotify()
	const previewer = useMemo(() => new DeviceImportPreviewer(new DeviceImportHttpRepository()), [])

	return useMutation({
		mutationFn: (params: PreviewDeviceImportParams) => previewer.execute(params),
		onError: error => {
			notify.error(error)
		}
	})
}

export function useApplyDeviceImport() {
	const notify = useNotify()
	const applier = useMemo(() => new DeviceImportApplier(new DeviceImportHttpRepository()), [])

	return useMutation({
		mutationFn: (params: ApplyDeviceImportParams) => applier.execute(params),
		onSuccess: data => {
			queryClient.invalidateQueries({ queryKey: ['devices'] })
			queryClient.invalidateQueries({ queryKey: ['device'] })
			queryClient.invalidateQueries({ queryKey: ['histories'] })
			queryClient.invalidateQueries({ queryKey: ['dashboard'] })
			queryClient.invalidateQueries({ queryKey: DEVICE_IMPORT_QUERY_KEYS.allAliases })
			const { created, updated, failed } = data.summary
			notify.success(
				failed > 0
					? `Importación finalizada: ${created} creados, ${updated} actualizados, ${failed} con error.`
					: `Importación completada: ${created} creados y ${updated} actualizados.`
			)
		},
		onError: error => {
			notify.error(error)
		}
	})
}

export function useSaveImportAliases() {
	const notify = useNotify()
	const saver = useMemo(() => new ImportAliasSaver(new DeviceImportHttpRepository()), [])

	return useMutation({
		mutationFn: (aliases: InlineImportAlias[]) => saver.execute(aliases),
		onSuccess: response => {
			queryClient.invalidateQueries({ queryKey: DEVICE_IMPORT_QUERY_KEYS.allAliases })
			notify.success(response.message || 'Alias guardados correctamente.')
		},
		onError: error => {
			notify.error(error)
		}
	})
}

export function useDeleteImportAlias() {
	const notify = useNotify()
	const deleter = useMemo(() => new ImportAliasDeleter(new DeviceImportHttpRepository()), [])

	return useMutation({
		mutationFn: (id: string) => deleter.execute(id),
		onSuccess: response => {
			queryClient.invalidateQueries({ queryKey: DEVICE_IMPORT_QUERY_KEYS.allAliases })
			notify.success(response.message || 'Alias eliminado correctamente.')
		},
		onError: error => {
			notify.error(error)
		}
	})
}
