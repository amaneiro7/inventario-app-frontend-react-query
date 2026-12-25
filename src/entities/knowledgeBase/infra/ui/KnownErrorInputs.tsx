import { memo } from 'react'
import { KbScopeAssociationsField } from '@/features/knowledge-base/ui/KbScopeAssociationsField'
import { SoftwareSelectField } from '@/features/software-management/ui/SoftwareSelectField'
import { HelpTooltip } from '@/shared/ui/HelpTooltip'
import { CompactTextarea } from '@/shared/ui/Input/CompactField'
import { Input } from '@/shared/ui/Input/Input'
import {
	KNOWN_ERROR_SEVERITIES,
	KNOWN_ERROR_SEVERITY_LABELS,
	KNOWN_ERROR_STATUS_LABELS,
	KNOWN_ERROR_STATUSES,
	type KnownErrorSeverity,
	type KnownErrorStatus
} from '../../domain/knowledgeBase.types'
import {
	type DefaultKnownError,
	type KnownErrorErrors,
	type KnownErrorFormAction
} from '../reducers/knownErrorFormReducer'

const SEVERITY_OPTIONS = KNOWN_ERROR_SEVERITIES.map(value => ({
	value,
	label: KNOWN_ERROR_SEVERITY_LABELS[value]
}))

const STATUS_OPTIONS = KNOWN_ERROR_STATUSES.map(value => ({
	value,
	label: KNOWN_ERROR_STATUS_LABELS[value]
}))

interface KnownErrorInputsProps {
	formData: DefaultKnownError
	errors?: KnownErrorErrors
	isLoading: boolean
	canEdit?: boolean
	handleChange: (name: KnownErrorFormAction['type'], value: unknown) => void
}

export const KnownErrorInputs = memo(
	({
		formData,
		errors,
		isLoading,
		canEdit = true,
		handleChange
	}: KnownErrorInputsProps) => {
		return (
			<div className="flex w-full flex-col gap-5">
				<div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
					<div className="flex items-start gap-2">
						<Input
							id="known-error-code"
							name="code"
							label="Código"
							value={formData.code}
							isLoading={isLoading}
							readOnly={!canEdit}
							required
							error={Boolean(errors?.code)}
							errorMessage={errors?.code}
							onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
								handleChange('code', event.target.value)
							}
						/>
						<HelpTooltip text="Identificador corto único del error (se guarda en mayúsculas, ej. ERR-VPN-01)." />
					</div>

					<Input
						id="known-error-technical-code"
						name="technicalCode"
						label="Código técnico / Error del sistema"
						value={formData.technicalCode}
						readOnly={!canEdit}
						placeholder="Ej. 0x80070005 / ERR_TIMEOUT"
						transform
						onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
							handleChange('technicalCode', event.target.value)
						}
						error={Boolean(errors?.technicalCode)}
						errorMessage={errors?.technicalCode}
					/>

					<Input
						id="known-error-title"
						name="title"
						label="Título *"
						value={formData.title}
						readOnly={!canEdit}
						required
						placeholder="Ej. Fallo de autenticación en impresora red"
						transform
						onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
							handleChange('title', event.target.value)
						}
						error={Boolean(errors?.title)}
						errorMessage={errors?.title}
					/>

					<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
						<SoftwareSelectField
							id="known-error-severity"
							label="Severidad *"
							value={formData.severity}
							disabled={!canEdit}
							options={SEVERITY_OPTIONS}
							onValueChange={val =>
								handleChange('severity', val as KnownErrorSeverity)
							}
						/>
						<SoftwareSelectField
							id="known-error-status"
							label="Estado"
							value={formData.status}
							disabled={!canEdit}
							options={STATUS_OPTIONS}
							onValueChange={val => handleChange('status', val as KnownErrorStatus)}
						/>
						<Input
							id="known-error-occurrences"
							name="occurrenceCount"
							label="Ocurrencias"
							type="number"
							min={0}
							step={1}
							readOnly={!canEdit}
							transform
							value={formData.occurrenceCount}
							onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
								handleChange('occurrenceCount', event.target.value)
							}
							error={Boolean(errors?.occurrenceCount)}
							errorMessage={errors?.occurrenceCount}
						/>
					</div>
				</div>

				<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
					<div className="space-y-1">
						<CompactTextarea
							id="known-error-symptoms"
							label="Síntomas * (mín. 5 caracteres)"
							rows={4}
							readOnly={!canEdit}
							required
							value={formData.symptoms}
							onChange={val => handleChange('symptoms', val)}
						/>
						{errors?.symptoms && (
							<p className="text-rojo text-xs font-medium">{errors.symptoms}</p>
						)}
					</div>

					<CompactTextarea
						id="known-error-root-cause"
						label="Causa raíz (opcional)"
						rows={4}
						readOnly={!canEdit}
						value={formData.rootCause}
						onChange={val => handleChange('rootCause', val)}
					/>

					<div className="space-y-1">
						<CompactTextarea
							id="known-error-resolution"
							label="Pasos de resolución * (mín. 5 caracteres)"
							rows={5}
							readOnly={!canEdit}
							required
							value={formData.resolutionSteps}
							onChange={val => handleChange('resolutionSteps', val)}
						/>
						{errors?.resolutionSteps && (
							<p className="text-rojo text-xs font-medium">
								{errors.resolutionSteps}
							</p>
						)}
					</div>

					<CompactTextarea
						id="known-error-workaround"
						label="Solución temporal / Workaround (opcional)"
						rows={5}
						readOnly={!canEdit}
						value={formData.workaround}
						onChange={val => handleChange('workaround', val)}
					/>
				</div>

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

KnownErrorInputs.displayName = 'KnownErrorInputs'
