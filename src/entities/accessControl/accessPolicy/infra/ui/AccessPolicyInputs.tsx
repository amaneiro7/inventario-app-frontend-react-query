import { lazy, memo } from 'react'
import { Input } from '@/shared/ui/Input/Input'
import {
	type AccessPolicyErrors,
	type Action,
	type DefaultAccessPolicy
} from '@/entities/accessControl/accessPolicy/infra/reducers/accessPolicyFormReducer'

const PermissionGroupTrasnferList = lazy(() =>
	import('@/features/permissions-group-transfer-list/ui/PermissionGroupTransferList').then(m => ({
		default: m.PermissionGroupTrasnferList
	}))
)

const RoleCombobox = lazy(() =>
	import('@/entities/role/infra/ui/RoleComboBox').then(m => ({
		default: m.RoleCombobox
	}))
)

const CargoCombobox = lazy(() =>
	import('@/entities/employee/cargo/infra/ui/CargoComboBox').then(m => ({
		default: m.CargoCombobox
	}))
)
const UnidadCombobox = lazy(() =>
	import('@/entities/employee/unidad/infra/ui/UnidadComboBox').then(m => ({
		default: m.UnidadCombobox
	}))
)
const HelpTooltip = lazy(() =>
	import('@/shared/ui/HelpTooltip').then(m => ({ default: m.HelpTooltip }))
)

interface AccessPolicyInputsProps {
	formData: DefaultAccessPolicy
	errors?: AccessPolicyErrors
	isLoading: boolean
	canEdit?: boolean
	handleChange: (name: Action['type'], value: string | number) => void
}

export const AccessPolicyInputs = memo(
	({ errors, canEdit, isLoading, formData, handleChange }: AccessPolicyInputsProps) => {
		return (
			<>
				<div className="grid gap-4 md:grid-cols-2">
					<div className="flex items-start gap-2">
						<Input
							id="access-policy-name"
							value={formData.name}
							name="name"
							label="Nombre de la política de acceso"
							isLoading={isLoading}
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								handleChange('name', e.target.value)
							}
							error={!!errors?.name}
							errorMessage={errors?.name}
							required
							readOnly={!canEdit}
						/>
						<HelpTooltip text="Nombre descriptivo para identificar esta regla de acceso." />
					</div>
					<div className="flex items-start gap-2">
						<Input
							id="access-policy-priority"
							value={formData.priority}
							name="priority"
							label="Prioridad"
							type="number"
							isLoading={isLoading}
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								handleChange('priority', Number(e.target.value))
							}
							error={!!errors?.priority}
							errorMessage={errors?.priority}
							required
							readOnly={!canEdit}
						/>
						<HelpTooltip text="Orden de evaluación de la política cuando un usuario coincide con múltiples reglas." />
					</div>
				</div>
				<div className="grid gap-4 md:grid-cols-2">
					<div className="flex items-start gap-2">
						<RoleCombobox
							value={formData.roleId ?? ''}
							handleChange={(_name, value) => handleChange('roleId', value as string)}
							name="roleId"
							isLoading={isLoading}
							readonly={!canEdit}
						/>
						<HelpTooltip text="Rol base de usuario al que se aplicará esta política." />
					</div>
					<div className="flex items-start gap-2">
						<UnidadCombobox
							value={formData.unidadId ?? ''}
							handleChange={(_name, value) => handleChange('unidadId', value as string)}
							name="unidadId"
							method="search"
							isLoading={isLoading}
							readonly={!canEdit}
						/>
						<HelpTooltip text="Unidad organizativa objetivo de la política." />
					</div>
				</div>

				<div className="grid gap-4 md:grid-cols-2">
					<div className="flex items-start gap-2">
						<CargoCombobox
							value={formData.cargoId ?? ''}
							handleChange={(_name, value) => handleChange('cargoId', value as string)}
							name="cargoId"
							unidadId={formData.unidadId ?? ''}
							isLoading={isLoading}
							readonly={!canEdit}
						/>
						<HelpTooltip text="Cargo específico dentro de la unidad seleccionada." />
					</div>
				</div>

				<PermissionGroupTrasnferList
					isLoading={isLoading}
					value={formData.permissionGroupIds}
					name="permissions"
					readonly={!canEdit}
					onAddPermissionGroup={handleChange}
					onRemovePermissionGroup={handleChange}
				/>
			</>
		)
	}
)

AccessPolicyInputs.displayName = 'AccessPolicyInputs'
