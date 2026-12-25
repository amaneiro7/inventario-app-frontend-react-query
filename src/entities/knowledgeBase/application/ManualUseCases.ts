import { type Response } from '@/entities/shared/domain/methods/Response'
import { Manual } from '../domain/entity/Manual'
import {
	hasManualPdf,
	type KnowledgeBaseDashboardDto,
	type KnowledgeBaseQueryParams,
	type ManualDto,
	type ManualFormValues,
	type ManualJsonPayload,
	type ManualStatus,
	validateManualPublishRequirements
} from '../domain/knowledgeBase.types'
import { type ManualRepository } from '../domain/repository/ManualRepository'

export class KnowledgeBaseDashboardGetter {
	constructor(private readonly repository: ManualRepository) {}

	async execute(): Promise<KnowledgeBaseDashboardDto> {
		return await this.repository.getDashboard()
	}
}

export class ManualGetByCriteria {
	constructor(private readonly repository: ManualRepository) {}

	async search(params: KnowledgeBaseQueryParams = {}): Promise<Response<ManualDto>> {
		return await this.repository.getAll(params)
	}
}

export class ManualGetter {
	constructor(private readonly repository: ManualRepository) {}

	async execute(id: string): Promise<ManualDto> {
		return await this.repository.getById(id)
	}
}

export class ManualCreator {
	constructor(private readonly repository: ManualRepository) {}

	async create({
		id,
		body
	}: {
		id?: string
		body: FormData | ManualJsonPayload
	}): Promise<{ message: string; data?: ManualDto }> {
		return id
			? await this.repository.update(id, body)
			: await this.repository.save(body)
	}

	async createFromForm(values: ManualFormValues): Promise<{ message: string; data?: ManualDto }> {
		const body = Manual.create(values).toRequestBody()
		return values.id
			? await this.repository.update(values.id, body)
			: await this.repository.save(body)
	}
}

export class ManualPublisher {
	constructor(private readonly repository: ManualRepository) {}

	async execute({
		id,
		status = 'PUBLISHED',
		manual
	}: {
		id: string
		status?: ManualStatus
		manual?: Pick<ManualDto, 'format' | 'content' | 'hasFile' | 'fileName' | 'filePath' | 'fileUrl' | 'fileSize'>
	}): Promise<{ message: string; data?: ManualDto }> {
		if (manual && status === 'PUBLISHED') {
			const error = validateManualPublishRequirements({
				format: manual.format,
				content: manual.content,
				hasPdf: hasManualPdf(manual)
			})
			if (error) {
				throw new Error(error)
			}
		}
		return await this.repository.publish(id, status)
	}
}

export class ManualDeleter {
	constructor(private readonly repository: ManualRepository) {}

	async execute(id: string): Promise<{ message: string }> {
		return await this.repository.delete(id)
	}
}

export class ManualPdfDownloader {
	constructor(private readonly repository: ManualRepository) {}

	async execute({ id, fallbackName }: { id: string; fallbackName: string }): Promise<void> {
		await this.repository.downloadPdf(id, fallbackName)
	}
}
