import type {
	ApplyDeviceImportParams,
	DeviceImportApplyDto,
	DeviceImportPreviewDto,
	ImportAliasDto,
	ImportAliasEntityType,
	InlineImportAlias,
	PreviewDeviceImportParams
} from '../domain/deviceImport.types'
import type { DeviceImportRepository } from '../domain/repository/DeviceImportRepository'
import { assertValidImportExcelFile } from '../domain/value-object/ImportExcelFile'

export class DeviceImportPreviewer {
	constructor(private readonly repository: DeviceImportRepository) {}

	async execute(params: PreviewDeviceImportParams): Promise<DeviceImportPreviewDto> {
		assertValidImportExcelFile(params.file)
		return await this.repository.preview(params)
	}
}

export class DeviceImportApplier {
	constructor(private readonly repository: DeviceImportRepository) {}

	async execute(params: ApplyDeviceImportParams): Promise<DeviceImportApplyDto> {
		assertValidImportExcelFile(params.file)
		return await this.repository.apply(params)
	}
}

export class ImportAliasLister {
	constructor(private readonly repository: DeviceImportRepository) {}

	async execute(entityType?: ImportAliasEntityType): Promise<ImportAliasDto[]> {
		return await this.repository.listAliases(entityType)
	}
}

export class ImportAliasSaver {
	constructor(private readonly repository: DeviceImportRepository) {}

	async execute(
		aliases: InlineImportAlias[]
	): Promise<{ message: string; data: ImportAliasDto[] }> {
		if (!Array.isArray(aliases) || aliases.length === 0) {
			throw new Error('Debes proporcionar al menos un alias para guardar.')
		}
		const normalized: InlineImportAlias[] = aliases.map(alias => {
			const sourceValue = alias.sourceValue?.trim()
			const targetId = alias.targetId?.trim()
			if (!sourceValue) {
				throw new Error('El valor de origen del alias es obligatorio.')
			}
			if (!targetId) {
				throw new Error(`Debes seleccionar un destino para "${sourceValue}".`)
			}
			return {
				entityType: alias.entityType,
				sourceValue,
				targetId
			}
		})
		return await this.repository.saveAliases(normalized)
	}
}

export class ImportAliasDeleter {
	constructor(private readonly repository: DeviceImportRepository) {}

	async execute(id: string): Promise<{ message: string }> {
		const trimmedId = id?.trim()
		if (!trimmedId) {
			throw new Error('El identificador del alias es obligatorio.')
		}
		return await this.repository.deleteAlias(trimmedId)
	}
}
