import { lazy, memo, useMemo } from 'react'
import { type DefaultOperatingSystem } from '../reducers/operatingSystemFormReducer'
import { type Action, type OperatingSystemsErrors } from '../reducers/operatingSystemFormReducer'
import { OperatingSystemFamilyCombobox } from '../../../operatingSystemFamily/infra/ui/OperatingSystemFamilyComboBox'
import { useGetAllOperatingSystem } from '../hook/useGetAllOperatingSystem'
import { OperatingSystemName } from '../../domain/value-object/OperatingSystemName'
import { OperatingSystemBuildNumber } from '../../domain/value-object/OperatingSystemBuildNumber'
import { OperatingSystemVersion } from '../../domain/value-object/OperatingSystemVersion'
import { Input } from '@/shared/ui/Input/Input'

const HelpTooltip = lazy(() =>
	import('@/shared/ui/HelpTooltip').then(m => ({ default: m.HelpTooltip }))
)

interface OperatingSystemInputsProps {
	errors?: OperatingSystemsErrors
	formData: DefaultOperatingSystem
	isLoading: boolean
	canEdit?: boolean
	required?: {
		name: boolean
		buildNumber: boolean
		version: boolean
		operatingSystemFamilyId: boolean
	}
	disabled?: {
		name: boolean
		buildNumber: boolean
		version: boolean
		operatingSystemFamilyId: boolean
	}
	handleChange: (name: Action['type'], value: string) => void
}

export const OperatingSystemInputs = memo(
	({
		errors,
		formData,
		isLoading,
		canEdit = true,
		required,
		disabled,
		handleChange
	}: OperatingSystemInputsProps) => {
		const { data: operatingSystems } = useGetAllOperatingSystem({})

		const nameOptions = useMemo(() => {
			const names = new Set<string>()
			operatingSystems?.data?.forEach(item => {
				if (item.name) {
					names.add(item.name)
				}
			})
			return Array.from(names).sort()
		}, [operatingSystems])

		return (
			<>
				<div className="flex items-start gap-2">
					<OperatingSystemFamilyCombobox
						value={formData.operatingSystemFamilyId}
						name="operatingSystemFamilyId"
						error={errors?.operatingSystemFamilyId}
						required={required?.operatingSystemFamilyId ?? true}
						disabled={disabled?.operatingSystemFamilyId ?? false}
						isLoading={isLoading}
						readonly={!canEdit}
						handleChange={(_name, value) =>
							handleChange('operatingSystemFamilyId', String(value))
						}
					/>
					<HelpTooltip text="Familia base del sistema operativo (ej. Windows, Linux, macOS)." />
				</div>

				<div className="flex items-start gap-2">
					<Input
						id="operatingSystem-name"
						value={formData.name}
						name="name"
						label="Nombre de la versión"
						isLoading={isLoading}
						onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
							handleChange('name', e.target.value)
						}
						error={!!errors?.name}
						errorMessage={errors?.name}
						required={required?.name ?? true}
						disabled={disabled?.name ?? false}
						readOnly={!canEdit}
						minLength={OperatingSystemName.NAME_MIN_LENGTH}
						maxLength={OperatingSystemName.NAME_MAX_LENGTH}
						list="operatingSystemNameList"
					/>
					<HelpTooltip text="Nombre completo de la versión o edición del sistema operativo (ej. Windows 11 Pro 23H2, Ubuntu 24.04 LTS)." />
				</div>
				<datalist id="operatingSystemNameList">
					{nameOptions.map(option => (
						<option key={option} value={option}>
							{option}
						</option>
					))}
				</datalist>

				<div className="grid gap-4 md:grid-cols-2">
					<div className="flex items-start gap-2">
						<Input
							id="operatingSystem-version"
							value={formData.version ?? ''}
							name="version"
							label="Versión"
							isLoading={isLoading}
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								handleChange('version', e.target.value)
							}
							error={!!errors?.version}
							errorMessage={errors?.version}
							required={required?.version ?? false}
							disabled={disabled?.version ?? false}
							readOnly={!canEdit}
							maxLength={OperatingSystemVersion.MAX_LENGTH}
						/>
						<HelpTooltip text="Código de versión o lanzamiento del sistema operativo (ej. 23H2, 22H2, 24.04)." />
					</div>

					<div className="flex items-start gap-2">
						<Input
							id="operatingSystem-buildNumber"
							value={formData.buildNumber ?? ''}
							name="buildNumber"
							label="Build Number"
							isLoading={isLoading}
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								handleChange('buildNumber', e.target.value)
							}
							error={!!errors?.buildNumber}
							errorMessage={errors?.buildNumber}
							required={required?.buildNumber ?? false}
							disabled={disabled?.buildNumber ?? false}
							readOnly={!canEdit}
							maxLength={OperatingSystemBuildNumber.MAX_LENGTH}
						/>
						<HelpTooltip text="Número de compilación específico si aplica (ej. 22631, 19045)." />
					</div>
				</div>
			</>
		)
	}
)

OperatingSystemInputs.displayName = 'OperatingSystemInputs'
