import { lazy, memo } from 'react'
import { Input } from '@/shared/ui/Input/Input'
import Typography from '@/shared/ui/Typography'
import { Checkbox } from '@/shared/ui/Checkbox'
import {
	type Action,
	type DefaultModel,
	type ModelDisabled,
	type ModelErrors,
	type ModelRequired
} from '@/entities/model/models/infra/reducers/modelFormReducer'
import { type FormMode } from '@/shared/lib/hooks/useGetFormMode'

const MainCategoryCombobox = lazy(() =>
	import('@/entities/mainCategory/infra/ui/MainCategoryComboBox').then(m => ({
		default: m.MainCategoryCombobox
	}))
)
const CategoryCombobox = lazy(() =>
	import('@/entities/category/infra/ui/CategoryComboBox').then(m => ({
		default: m.CategoryCombobox
	}))
)
const BrandCombobox = lazy(() =>
	import('@/entities/brand/infra/ui/BrandComboBox').then(m => ({ default: m.BrandCombobox }))
)

const AddtionalModelFeatures = lazy(() =>
	import('@/entities/model/models/infra/ui/ModelFeatures/AdditionalModelFeatures').then(m => ({
		default: m.AddtionalModelFeatures
	}))
)
const HelpTooltip = lazy(() =>
	import('@/shared/ui/HelpTooltip').then(m => ({ default: m.HelpTooltip }))
)

interface ModelInputsProps {
	formData: DefaultModel
	errors: ModelErrors
	required: ModelRequired
	disabled: ModelDisabled
	mode?: FormMode
	handleChange: (name: Action['type'], value: any) => void
	isLoading: boolean
	canEdit: boolean
}

/**
 * `ModelInputs` is a memoized functional component that renders the input fields
 * for model information. It includes comboboxes for main category, category, and brand,
 * a text input for the model name, a checkbox for generic models, and dynamically loaded
 * additional features based on the selected main category and category.
 */
export const ModelInputs = memo(function ({
	errors,
	disabled,
	required,
	formData,
	mode,
	isLoading,
	canEdit,
	handleChange
}: ModelInputsProps) {
	return (
		<div className="flex flex-col gap-4">
			<div className="grid grid-cols-2 gap-5">
				<div className="flex flex-col gap-4 rounded-lg border border-gray-400 p-8 pt-4">
					<Typography color="azul" variant="h4">
						Clasificación del dispositivo
					</Typography>

					<div className="flex items-start gap-2">
						<MainCategoryCombobox
							value={formData.mainCategoryId}
							handleChange={(_name, value) => handleChange('mainCategoryId', value)}
							name="mainCategoryId"
							error={errors.mainCategoryId}
							required={required.mainCategoryId}
							disabled={disabled.mainCategoryId}
							readonly={mode === 'edit' || !canEdit}
							isLoading={isLoading}
						/>
						<HelpTooltip text="Agrupación principal a la que pertenece el modelo (Computadoras, Monitores, Impresoras, etc.)." />
					</div>
					<div className="flex items-start gap-2">
						<CategoryCombobox
							value={formData.categoryId}
							handleChange={(_name, value) => handleChange('categoryId', value)}
							mainCategoryId={formData.mainCategoryId}
							name="categoryId"
							error={errors.categoryId}
							required={required.categoryId}
							disabled={disabled.categoryId}
							readonly={mode === 'edit' || !canEdit}
							isLoading={isLoading}
						/>
						<HelpTooltip text="Categoría específica del modelo. Determina qué atributos técnicos adicionales se habilitarán abajo." />
					</div>
					<div className="flex items-start gap-2">
						<BrandCombobox
							value={formData.brandId}
							mainCategoryId={formData.mainCategoryId}
							categoryId={formData.categoryId}
							handleChange={(_name, value) => handleChange('brandId', value)}
							name="brandId"
							error={errors.brandId}
							required={required.brandId}
							disabled={disabled.brandId}
							readonly={mode === 'edit' || !canEdit}
							isLoading={isLoading}
						/>
						<HelpTooltip text="Marca o fabricante asociado a la categoría seleccionada." />
					</div>
				</div>
				<div className="flex flex-col gap-4 rounded-lg border border-gray-400 p-8 pt-4">
					<Typography color="azul" variant="h4">
						Información del modelo
					</Typography>
					<div className="flex items-start gap-2">
						<Input
							id="model-name"
							value={formData.name}
							name="name"
							isLoading={isLoading}
							label="Nombre del modelo"
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								handleChange('name', e.target.value)
							}
							error={!!errors?.name}
							errorMessage={errors?.name}
							required={required.name}
							disabled={disabled.name}
							readOnly={!canEdit}
						/>
						<HelpTooltip text="Nombre o código comercial del modelo (ej. OptiPlex 7090, ThinkPad T14)." />
					</div>
					<div className="flex items-center gap-2">
						<Checkbox
							text="¿Es un modelo genérico?"
							name="generic"
							value={formData.generic}
							readOnly={!canEdit}
							disabled={disabled.generic}
							onChange={e => {
								handleChange('generic', e.target.checked)
							}}
						/>
						<HelpTooltip text="Si está marcado, los dispositivos creados con este modelo no requerirán número de serial obligatorio." />
					</div>
				</div>
			</div>

			{/* Informacion Adicional */}

			<AddtionalModelFeatures
				formData={formData}
				errors={errors}
				canEdit={canEdit}
				required={required}
				disabled={disabled}
				handleChange={handleChange}
				isLoading={isLoading}
			/>
		</div>
	)
})
