import { memo } from 'react'
import {
	ROLE_USER_GUIDE_TEMPLATES,
	type RoleUserGuideTemplate
} from '@/features/knowledge-base/model/roleUserGuideTemplates'
import { KbScopeAssociationsField } from '@/features/knowledge-base/ui/KbScopeAssociationsField'
import { SoftwareSelectField } from '@/features/software-management/ui/SoftwareSelectField'
import Button from '@/shared/ui/Button'
import { Checkbox } from '@/shared/ui/Checkbox'
import { HelpTooltip } from '@/shared/ui/HelpTooltip'
import { CompactTextarea } from '@/shared/ui/Input/CompactField'
import { Input } from '@/shared/ui/Input/Input'
import {
	MANUAL_FORMAT_LABELS,
	MANUAL_FORMATS,
	MANUAL_STATUS_LABELS,
	MANUAL_STATUSES,
	MANUAL_TYPE_LABELS,
	MANUAL_TYPES,
	type ManualFormat,
	type ManualStatus,
	type ManualType
} from '../../domain/knowledgeBase.types'
import {
	type DefaultManual,
	type ManualErrors,
	type ManualFormAction
} from '../reducers/manualFormReducer'

const TYPE_OPTIONS = MANUAL_TYPES.map(value => ({ value, label: MANUAL_TYPE_LABELS[value] }))
const FORMAT_OPTIONS = MANUAL_FORMATS.map(value => ({
	value,
	label: MANUAL_FORMAT_LABELS[value]
}))
const STATUS_OPTIONS = MANUAL_STATUSES.map(value => ({
	value,
	label: MANUAL_STATUS_LABELS[value]
}))

interface ManualInputsProps {
	formData: DefaultManual
	errors?: ManualErrors
	isLoading: boolean
	isAddMode: boolean
	canEdit?: boolean
	selectedFile: File | null
	handleChange: (name: ManualFormAction['type'], value: unknown) => void
	handleFileChange: (file: File | null) => void
}

export const ManualInputs = memo(
	({
		formData,
		errors,
		isLoading,
		isAddMode,
		canEdit = true,
		selectedFile,
		handleChange,
		handleFileChange
	}: ManualInputsProps) => {
		return (
			<div className="flex w-full flex-col gap-5">
				{isAddMode && canEdit && (
					<div className="border-border/70 bg-muted/30 space-y-2 rounded-xl border p-3">
						<p className="text-foreground text-xs font-semibold">
							Plantillas rápidas de Guía de Usuario
						</p>
						<div className="flex flex-wrap gap-2">
							{ROLE_USER_GUIDE_TEMPLATES.map((template: RoleUserGuideTemplate) => (
								<Button
									key={template.id}
									type="button"
									color="blanco"
									size="content"
									buttonSize="small"
									text={template.roleLabel}
									onClick={() =>
										handleChange('applyTemplate', {
											title: template.title,
											summary: template.summary,
											content: template.content
										})
									}
								/>
							))}
						</div>
					</div>
				)}

				<div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
					<div className="flex items-start gap-2">
						<Input
							id="manual-title"
							name="title"
							label="Título"
							value={formData.title}
							isLoading={isLoading}
							readOnly={!canEdit}
							required
							error={Boolean(errors?.title)}
							errorMessage={errors?.title}
							onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
								handleChange('title', event.target.value)
							}
						/>
						<HelpTooltip text="Título descriptivo del manual o procedimiento (entre 3 y 200 caracteres)." />
					</div>

					<Input
						id="manual-slug"
						name="slug"
						label="Slug (opcional, se autogenera)"
						value={formData.slug}
						readOnly={!canEdit}
						placeholder="guia-instalacion-vpn"
						transform
						onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
							handleChange('slug', event.target.value)
						}
						error={Boolean(errors?.slug)}
						errorMessage={errors?.slug}
					/>

					<SoftwareSelectField
						id="manual-type"
						label="Tipo de manual *"
						value={formData.manualType}
						disabled={!canEdit}
						options={TYPE_OPTIONS}
						onValueChange={val => handleChange('manualType', val as ManualType)}
					/>

					<SoftwareSelectField
						id="manual-format"
						label="Formato *"
						value={formData.format}
						disabled={!canEdit}
						options={FORMAT_OPTIONS}
						onValueChange={val => handleChange('format', val as ManualFormat)}
					/>

					<Input
						id="manual-version"
						name="documentVersion"
						label="Versión del documento"
						value={formData.documentVersion}
						readOnly={!canEdit}
						placeholder="1.0"
						transform
						onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
							handleChange('documentVersion', event.target.value)
						}
						error={Boolean(errors?.documentVersion)}
						errorMessage={errors?.documentVersion}
					/>

					<SoftwareSelectField
						id="manual-status"
						label="Estado"
						value={formData.status}
						disabled={!canEdit}
						options={STATUS_OPTIONS}
						onValueChange={val => handleChange('status', val as ManualStatus)}
					/>
				</div>

				<div className="space-y-1">
					<CompactTextarea
						id="manual-summary"
						label="Resumen (máx. 500 caracteres)"
						rows={2}
						readOnly={!canEdit}
						value={formData.summary}
						onChange={val => handleChange('summary', val)}
						placeholder="Breve descripción del objetivo y público de este manual..."
					/>
					{errors?.summary && (
						<p className="text-rojo text-xs font-medium">{errors.summary}</p>
					)}
				</div>

				{formData.format !== 'PDF' && (
					<CompactTextarea
						id="manual-content"
						label={
							formData.format === 'MARKDOWN'
								? 'Contenido Markdown *'
								: 'Contenido Markdown (requerido en Híbrido)'
						}
						rows={8}
						readOnly={!canEdit}
						value={formData.content}
						onChange={val => handleChange('content', val)}
						placeholder="# Título&#10;1. Paso uno..."
					/>
				)}

				{formData.format !== 'MARKDOWN' && (
					<div className="border-border space-y-2 rounded-lg border p-3">
						<label htmlFor="manual-pdf-file" className="text-xs font-medium">
							Archivo PDF adjunto{' '}
							{selectedFile
								? `(seleccionado: ${selectedFile.name})`
								: formData.hasExistingFile && !formData.removeFile
									? `(actual: ${formData.existingFileName || 'adjunto.pdf'})`
									: ''}
						</label>
						<input
							id="manual-pdf-file"
							type="file"
							disabled={!canEdit}
							accept="application/pdf,.pdf"
							onChange={event => {
								const selected = event.target.files?.[0] ?? null
								handleFileChange(selected)
							}}
							className="text-foreground block w-full text-xs file:mr-3 file:rounded-md file:border-0 file:bg-slate-200 file:px-3 file:py-1.5 file:text-xs file:font-medium disabled:opacity-60 dark:file:bg-slate-800"
						/>
						{formData.id && formData.hasExistingFile && !selectedFile && (
							<Checkbox
								id="manual-remove-file"
								name="removeFile"
								disabled={!canEdit}
								text="Eliminar archivo PDF adjunto actual"
								value={formData.removeFile}
								onChange={event =>
									handleChange('removeFile', event.target.checked)
								}
							/>
						)}
					</div>
				)}

				<KbScopeAssociationsField
					disabled={!canEdit}
					value={{
						categoryIds: formData.categoryIds,
						modelIds: formData.modelIds,
						softwareIds: formData.softwareIds,
						operatingSystemFamilyIds: formData.operatingSystemFamilyIds
					}}
					onChange={scope => handleChange('scope', scope)}
				/>
			</div>
		)
	}
)

ManualInputs.displayName = 'ManualInputs'
