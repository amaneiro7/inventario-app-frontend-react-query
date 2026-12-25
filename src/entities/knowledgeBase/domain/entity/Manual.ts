import {
	validateManualPublishRequirements,
	type ManualFormat,
	type ManualFormValues,
	type ManualJsonPayload,
	type ManualStatus,
	type ManualType
} from '../knowledgeBase.types'
import { ManualDocumentVersion } from '../value-object/ManualDocumentVersion'
import { ManualSlug } from '../value-object/ManualSlug'
import { ManualSummary } from '../value-object/ManualSummary'
import { ManualTitle } from '../value-object/ManualTitle'

export function validateManualPdfFile(file?: File | null): string | null {
	if (!file) return null
	const isPdfMime = file.type === 'application/pdf' || file.type === ''
	const isPdfName = file.name.toLowerCase().endsWith('.pdf')
	if (!isPdfMime || !isPdfName) {
		return 'El archivo adjunto debe ser un documento PDF válido (.pdf).'
	}
	return null
}

export class Manual {
	constructor(
		private readonly id: string | undefined,
		private readonly title: ManualTitle,
		private readonly slug: ManualSlug,
		private readonly summary: ManualSummary,
		private readonly manualType: ManualType,
		private readonly format: ManualFormat,
		private readonly content: string,
		private readonly documentVersion: ManualDocumentVersion,
		private readonly status: ManualStatus,
		private readonly file: File | null,
		private readonly removeFile: boolean,
		private readonly categoryIds: string[],
		private readonly modelIds: string[],
		private readonly softwareIds: string[],
		private readonly operatingSystemFamilyIds: string[]
	) {}

	static create(values: ManualFormValues): Manual {
		const title = new ManualTitle(values.title)
		const slug = new ManualSlug(values.slug)
		const summary = new ManualSummary(values.summary)
		const documentVersion = new ManualDocumentVersion(values.documentVersion)

		const fileError = validateManualPdfFile(values.file)
		if (fileError) {
			throw new Error(fileError)
		}

		if (values.status === 'PUBLISHED') {
			const hasPdf = Boolean(values.file) || (values.hasExistingFile && !values.removeFile)
			const publishError = validateManualPublishRequirements({
				format: values.format,
				content: values.content,
				hasPdf
			})
			if (publishError) {
				throw new Error(publishError)
			}
		}

		return new Manual(
			values.id,
			title,
			slug,
			summary,
			values.manualType,
			values.format,
			values.content,
			documentVersion,
			values.status,
			values.file,
			values.removeFile,
			Array.from(new Set(values.categoryIds)),
			Array.from(new Set(values.modelIds)),
			Array.from(new Set(values.softwareIds)),
			Array.from(new Set(values.operatingSystemFamilyIds))
		)
	}

	toRequestBody(): FormData | ManualJsonPayload {
		if (this.file) {
			const formData = new FormData()
			formData.append('title', this.title.value)
			if (this.slug.value) formData.append('slug', this.slug.value)
			if (this.summary.value) formData.append('summary', this.summary.value)
			formData.append('manualType', this.manualType)
			formData.append('format', this.format)
			if (this.content.trim()) formData.append('content', this.content)
			formData.append('documentVersion', this.documentVersion.value)
			formData.append('status', this.status)
			if (this.id) {
				formData.append('removeFile', this.removeFile ? 'true' : 'false')
			}
			formData.append('categoryIds', JSON.stringify(this.categoryIds))
			formData.append('modelIds', JSON.stringify(this.modelIds))
			formData.append('softwareIds', JSON.stringify(this.softwareIds))
			formData.append(
				'operatingSystemFamilyIds',
				JSON.stringify(this.operatingSystemFamilyIds)
			)
			formData.append('file', this.file)
			return formData
		}

		const payload: ManualJsonPayload = {
			title: this.title.value,
			manualType: this.manualType,
			format: this.format,
			documentVersion: this.documentVersion.value,
			status: this.status,
			categoryIds: [...this.categoryIds],
			modelIds: [...this.modelIds],
			softwareIds: [...this.softwareIds],
			operatingSystemFamilyIds: [...this.operatingSystemFamilyIds]
		}
		if (this.slug.value) payload.slug = this.slug.value
		if (this.summary.value) payload.summary = this.summary.value
		if (this.content.trim()) payload.content = this.content
		if (this.id && this.removeFile) payload.removeFile = true
		return payload
	}
}
