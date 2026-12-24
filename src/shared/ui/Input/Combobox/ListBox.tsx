import { lazy, Suspense } from 'react'
import { cn } from '@/shared/lib/utils'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { useListBoxNavigation } from './hook/useListBoxNavigation'
import { OptionList } from './OptionList'
import { type Highlight } from './RenderOption/RenderComboboxOption'

const SearchBar = lazy(async () => import('./SearchBar').then(m => ({ default: m.SearchBar })))

interface Props<
	T extends string | number | readonly string[],
	O extends { id: string }
> extends React.DetailedHTMLProps<React.InputHTMLAttributes<HTMLInputElement>, HTMLInputElement> {
	options: O[]
	value: T
	name: string
	label?: string
	loading: boolean
	inputValue?: string
	open: boolean
	searchField?: boolean
	required?: boolean
	onInputChange?: (value: string) => void
	handleOptionClick: (option: O) => void
	handleClose?: () => void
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
}

export function ListBox<O extends { id: string }, T extends string | number | readonly string[]>({
	id,
	options,
	name,
	label,
	inputValue,
	open,
	loading,
	searchField = true,
	displayAccessor,
	highlightFunction,
	renderOption,
	onInputChange,
	handleOptionClick,
	handleClose
}: Props<T, O>) {
	const { listRef, selectedIndex } = useListBoxNavigation({
		options,
		open,
		onSelect: handleOptionClick
	})

	// Definimos el ID de la lista en una constante para asegurar que ambos coincidan
	const listboxId = `combo-box-${name}-listbox`
	return (
		<>
			<div
				id={`combobox-${id}`}
				key={id}
				// W3C ARIA combobox container
				// oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
				role="combobox"
				aria-controls={listboxId}
				aria-expanded={open}
				aria-haspopup="listbox"
				aria-label={label ?? name}
				className={`div-popover ${open ? 'open' : 'close'}`}
			>
				{searchField && onInputChange ? (
					<Suspense fallback={null}>
						<SearchBar
							id={id}
							value={inputValue}
							onInputChange={onInputChange}
							open={open}
						/>
					</Suspense>
				) : null}
				{loading && options.length > 0 && (
					<output
						aria-live="polite"
						className="border-border bg-muted/60 text-muted-foreground flex items-center gap-1.5 border-b px-3 py-1.5 text-[11px] font-medium"
					>
						<CircleSpinningIcon width={12} height={12} color="gray" />
						<span>Cargando resultados...</span>
					</output>
				)}
				<ul
					// W3C ARIA listbox container
					// oxlint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role, jsx-a11y/prefer-tag-over-role
					role="listbox"
					className={cn(
						'text-popover-foreground flex flex-col text-xs',
						loading && options.length > 0 && 'opacity-60 transition-opacity'
					)}
					id={`combo-box-${name}-listbox`}
					aria-label={label ?? name}
					ref={listRef}
				>
					<OptionList
						options={options}
						inputValue={inputValue}
						selectedIndex={selectedIndex}
						onOptionClick={handleOptionClick}
						onClose={handleClose}
						loading={loading}
						displayAccessor={displayAccessor}
						highlightFunction={highlightFunction}
						renderOption={renderOption}
					/>
				</ul>
			</div>
		</>
	)
}
