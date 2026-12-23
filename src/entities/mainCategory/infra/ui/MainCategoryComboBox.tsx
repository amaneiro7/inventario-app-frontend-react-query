import { memo, useMemo } from 'react'
import { useGetAllMainCategory } from '@/entities/mainCategory/infra/hook/useGetAllMainCategory'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { filterAllowedMainCategories } from '@/features/auth/lib/allowedCategories'
import { Combobox } from '@/shared/ui/Input/Combobox'

interface MainCategoryComboboxProps {
	value?: string
	name: string
	error?: string
	required?: boolean
	disabled?: boolean
	readonly?: boolean
	handleChange: (name: string, value: string | number) => void
	isLoading?: boolean
}

/**
 * `MainCategoryCombobox` is a memoized functional component that provides a searchable combobox for selecting main categories.
 * It fetches main category data and displays it in a dropdown.
 */
export const MainCategoryCombobox = memo(({
	value = '',
	name,
	error = '',
	required = false,
	disabled = false,
	readonly = false,
	isLoading = false,
	handleChange
}: MainCategoryComboboxProps) => {
	const { data: mainCategories, isLoading: loading } = useGetAllMainCategory({})
	const { allowedCategoryIds } = usePermissionCheck()

	const options = useMemo(
		() => filterAllowedMainCategories(mainCategories?.data ?? [], allowedCategoryIds),
		[mainCategories, allowedCategoryIds]
	)

	return (
		<>
			<Combobox
				id="mainCategory"
				label="Categoria"
				value={value}
				name={name}
				loading={loading}
				isLoading={isLoading}
				options={options}
				required={required}
				disabled={disabled}
				error={!!error}
				errorMessage={error}
				searchField={false}
				readOnly={readonly}
				onChangeValue={handleChange}
			/>
		</>
	)
})


MainCategoryCombobox.displayName = 'MainCategoryCombobox'