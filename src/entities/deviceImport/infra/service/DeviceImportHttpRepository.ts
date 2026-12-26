import { fetching } from '@/shared/api/api'
import { DEVICE_IMPORT_URL } from '../../domain/entity/baseUrl'
import type {
	ApplyDeviceImportParams,
	DeviceImportApplyDto,
	DeviceImportPreviewDto,
	ImportAliasDto,
	ImportAliasEntityType,
	InlineImportAlias,
	PreviewDeviceImportParams
} from '../../domain/deviceImport.types'
import type { DeviceImportRepository } from '../../domain/repository/DeviceImportRepository'

const PREVIEW_TIMEOUT_MS = 120_000
const APPLY_TIMEOUT_MS = 180_000

export class DeviceImportHttpRepository implements DeviceImportRepository {
	async preview(params: PreviewDeviceImportParams): Promise<DeviceImportPreviewDto> {
		const formData = new FormData()
		formData.append('file', params.file)

		if (params.inlineAliases && params.inlineAliases.length > 0) {
			formData.append('inlineAliases', JSON.stringify(params.inlineAliases))
		}
		if (params.defaultHardDriveTypeId?.trim()) {
			formData.append('defaultHardDriveTypeId', params.defaultHardDriveTypeId.trim())
		}

		return await fetching<DeviceImportPreviewDto>({
			method: 'POST',
			url: `${DEVICE_IMPORT_URL}/devices/preview`,
			data: formData,
			headers: {
				'Content-Type': 'multipart/form-data'
			},
			timeout: PREVIEW_TIMEOUT_MS
		})
	}

	async apply(params: ApplyDeviceImportParams): Promise<DeviceImportApplyDto> {
		const formData = new FormData()
		formData.append('file', params.file)
		formData.append('persistInlineAliases', String(params.persistInlineAliases ?? true))

		if (params.inlineAliases && params.inlineAliases.length > 0) {
			formData.append('inlineAliases', JSON.stringify(params.inlineAliases))
		}
		if (params.rowNumbers !== undefined) {
			formData.append('rowNumbers', JSON.stringify(params.rowNumbers))
		}
		if (params.defaultHardDriveTypeId?.trim()) {
			formData.append('defaultHardDriveTypeId', params.defaultHardDriveTypeId.trim())
		}

		return await fetching<DeviceImportApplyDto>({
			method: 'POST',
			url: `${DEVICE_IMPORT_URL}/devices/apply`,
			data: formData,
			headers: {
				'Content-Type': 'multipart/form-data'
			},
			timeout: APPLY_TIMEOUT_MS
		})
	}

	async listAliases(entityType?: ImportAliasEntityType): Promise<ImportAliasDto[]> {
		const qs = entityType ? `?entityType=${encodeURIComponent(entityType)}` : ''
		const raw = await fetching<{ data?: ImportAliasDto[] } | ImportAliasDto[]>({
			method: 'GET',
			url: `${DEVICE_IMPORT_URL}/aliases${qs}`
		})
		if (Array.isArray(raw)) {
			return raw
		}
		return Array.isArray(raw?.data) ? raw.data : []
	}

	async saveAliases(
		aliases: InlineImportAlias[]
	): Promise<{ message: string; data: ImportAliasDto[] }> {
		return await fetching<{ message: string; data: ImportAliasDto[] }>({
			method: 'POST',
			url: `${DEVICE_IMPORT_URL}/aliases`,
			data: { aliases }
		})
	}

	async deleteAlias(id: string): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'DELETE',
			url: `${DEVICE_IMPORT_URL}/aliases/${encodeURIComponent(id)}`
		})
	}
}
