import { useRef } from 'react'
import { useCloseClickOrEscape } from '@/shared/lib/hooks/useCloseClickOrEscape'
import { useComboboxFocusInputs } from '../Combobox/hook/useComboboxFocusInputs'
import Typography from '@/shared/ui/Typography'
import { SearchLink } from '@/shared/ui/Button/SearchLink'
import { InputBase } from '../InputBase'
import { ListBox } from '../Combobox/ListBox'
import { type Highlight } from '../Combobox/RenderOption/RenderComboboxOption'

interface Props<O extends { id: string }, T extends string | number | readonly string[]> {
	id: string
	title: string
	url: string
	search: string
	loading: boolean
	options: O[]
	value: T
	name: string
	// Props para reutilizar el componente de listbox
	displayAccessor?: string | ((option: O) => string)
	highlightFunction?: (option: O, inputValue?: string) => { text: string; highlight: boolean }[]
	renderOption?: ({
		option,
		inputValue,
		highlight
	}: {
		option: O
		inputValue?: string
		highlight: Highlight<O>
	}) => React.ReactNode
	handleChange: (value: string) => void
	onChangeValue: (value: string) => void
}

export function SearchInput<
	O extends { id: string },
	T extends string | number | readonly string[]
>({
	id,
	title,
	url,
	name,
	value,
	loading,
	options,
	search,
	displayAccessor = 'name',
	highlightFunction,
	renderOption,
	handleChange,
	onChangeValue,
	...props
}: Props<O, T>) {
	const divRef = useRef<HTMLDivElement>(null) // Referencia al contenedor
	const { open, handleInputBlur, handleInputFocus, handlePopoverClose } = useComboboxFocusInputs({
		ref: divRef
	})
	useCloseClickOrEscape({ open, onClose: handlePopoverClose, ref: divRef })

	const completeSearchValueOnClick = (option: O) => {
		return typeof displayAccessor === 'string'
			? ((option as Record<string, unknown>)[displayAccessor]?.toString() ?? '')
			: displayAccessor(option)
	}

	const handleOptionClick = (option: O) => {
		handleChange(completeSearchValueOnClick(option))
		onChangeValue(option.id)
		handlePopoverClose()
	}

	const onHandleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		if (value) {
			onChangeValue('')
		}
		handleChange(event.target.value)
	}

	return (
		<div className="relative flex w-full items-start pt-1 md:max-w-sm lg:max-w-md">
			<Typography className="mt-2 shrink-0 pr-2" variant="p" color="gris">
				Buscar:
			</Typography>
			<InputBase
				id={id}
				ref={divRef}
				label={title}
				value={search}
				name={name}
				onFocus={handleInputFocus}
				onBlur={handleInputBlur}
				tabIndex={0}
			>
				<>
					<input
						id={id}
						type="search"
						className="button-popover text-left"
						value={search}
						onChange={onHandleChange}
						{...props}
					/>

					<ListBox
						searchField={false}
						options={options}
						value={value}
						name={name}
						loading={loading}
						open={open}
						displayAccessor={displayAccessor}
						highlightFunction={highlightFunction}
						renderOption={renderOption}
						handleOptionClick={handleOptionClick}
					/>
				</>
			</InputBase>
			<SearchLink
				onClick={() => {
					handleChange('')
					onChangeValue('')
				}}
				title={title}
				to={url}
				isDisabled={!value}
			/>
		</div>
	)
}
