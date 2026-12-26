import type {
	ApplyDeviceImportParams,
	DeviceImportApplyDto,
	DeviceImportPreviewDto,
	ImportAliasDto,
	ImportAliasEntityType,
	InlineImportAlias,
	PreviewDeviceImportParams
} from '../deviceImport.types'

export abstract class DeviceImportRepository {
	abstract preview(params: PreviewDeviceImportParams): Promise<DeviceImportPreviewDto>
	abstract apply(params: ApplyDeviceImportParams): Promise<DeviceImportApplyDto>
	abstract listAliases(entityType?: ImportAliasEntityType): Promise<ImportAliasDto[]>
	abstract saveAliases(
		aliases: InlineImportAlias[]
	): Promise<{ message: string; data: ImportAliasDto[] }>
	abstract deleteAlias(id: string): Promise<{ message: string }>
}
