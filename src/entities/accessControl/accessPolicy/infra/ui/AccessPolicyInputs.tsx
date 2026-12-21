import { lazy, memo } from 'react'
import { Input } from '@/shared/ui/Input/Input'
import { Checkbox } from '@/shared/ui/Checkbox'
import Typography from '@/shared/ui/Typography'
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
const CategoryTransferList = lazy(() =>
	import('@/entities/category/infra/ui/CategoryTransferList').then(m => ({
		default: m.CategoryTransferList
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
	handleChange: (name: Action['type'], value: string | number | string[] | null) => void
}

export const AccessPolicyInputs = memo(
	({ errors, canEdit, isLoading, formData, handleChange }: AccessPolicyInputsProps) => {
		const isCategoryRestricted = Array.isArray(formData.allowedCategoryIds)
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

				<div className="space-y-3 rounded-lg border border-gray-300 p-4">
					<div className="flex items-start justify-between gap-2">
						<div className="flex items-center gap-2">
							<Checkbox
								id="access-policy-restrict-categories"
								name="allowedCategoryIds"
								value={isCategoryRestricted}
								text="Restringir alcance a categorías de equipos específicas"
								readOnly={!canEdit}
								onChange={e =>
									handleChange(
										'allowedCategoryIds',
										e.target.checked ? [] : null
									)
								}
							/>
							<HelpTooltip text="Permite limitar qué categorías de equipos puede consultar o modificar esta política. Si está desactivado, aplica a todas las categorías (sin restricción)." />
						</div>
					</div>
					{isCategoryRestricted ? (
						<div className="space-y-2">
							{formData.allowedCategoryIds?.length === 0 && (
								<Typography variant="p" option="small" color="gris">
									Si no seleccionas ninguna categoría, la política se guardará sin
									restricción (todas las categorías permitidas).
								</Typography>
							)}
							<CategoryTransferList
								isLoading={isLoading}
								value={formData.allowedCategoryIds ?? []}
								name="allowedCategoryIds"
								readonly={!canEdit}
								onAddCategory={handleChange}
								onRemoveCategory={handleChange}
							/>
						</div>
					) : (
						<Typography variant="p" option="small" color="gris">
							Alcance actual: Todas / Sin restricción de categorías.
						</Typography>
					)}
				</div>
			</>
		)
	}
)

AccessPolicyInputs.displayName = 'AccessPolicyInputs'
