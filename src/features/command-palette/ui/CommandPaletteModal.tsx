import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CornerDownLeft, Loader2, Search, X } from 'lucide-react'
import { prefetchRoute } from '@/app/providers/routes/routePrefetch'
import { useTheme } from '@/app/providers/ThemeContext'
import { FEATURE_FLAGS } from '@/shared/config/featureFlags'
import { PERMISSIONS } from '@/shared/config/permissions'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { useTransitionNavigate } from '@/shared/lib/navigation/useTransitionNavigate'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { useGetAllDevicesInputSearch } from '@/entities/devices/devices/infra/hook/useGetAllDevicesInputSearch'
import { useGetAllEmployees } from '@/entities/employee/employee/infra/hook/useGetAllEmployee'
import { useTicketsList } from '@/entities/ticket/infra/useTicketQueries'
import { readAllSavedFilterViews } from '@/features/saved-filters/model/savedFiltersStorage'
import {
	buildPaletteEntries,
	groupPaletteEntries,
	type PaletteEntry
} from '../model/buildPaletteEntries'
import {
	buildNavigationCommands,
	pushRecentPath,
	readRecentPaths
} from '../model/commandCatalog'
import { CommandPaletteResultsList } from './CommandPaletteResultsList'

interface CommandPaletteModalProps {
	onClose: () => void
}

export function CommandPaletteModal({ onClose }: CommandPaletteModalProps) {
	const { navigateWithFeedback } = useTransitionNavigate()
	const { hasPermission, allowedCategoryIds } = usePermissionCheck()
	const { theme, setTheme } = useTheme()
	const inputRef = useRef<HTMLInputElement>(null)
	const activeItemRef = useRef<HTMLButtonElement>(null)

	const [query, setQuery] = useState('')
	const [debouncedQuery] = useDebounce(query, 250)
	const [activeIndex, setActiveIndex] = useState(0)
	const [recentPaths] = useState<string[]>(() => readRecentPaths())
	const [savedViews] = useState(() => readAllSavedFilterViews())

	useEffect(() => {
		inputRef.current?.focus()
	}, [])

	useEffect(() => {
		const handleEscape = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				event.preventDefault()
				onClose()
			}
		}
		window.addEventListener('keydown', handleEscape)
		return () => window.removeEventListener('keydown', handleEscape)
	}, [onClose])

	const allCommands = useMemo(
		() => buildNavigationCommands(hasPermission, allowedCategoryIds),
		[hasPermission, allowedCategoryIds]
	)

	const trimmedQuery = query.trim()
	const trimmedDebounced = debouncedQuery.trim()
	const isLiveSearchReady = trimmedDebounced.length >= 2

	const canSearchDevices =
		hasPermission(PERMISSIONS.DEVICES.READ_LIST) && hasPermission(PERMISSIONS.DEVICES.READ)
	const canSearchEmployees =
		hasPermission(PERMISSIONS.EMPLOYEES.READ_LIST) && hasPermission(PERMISSIONS.EMPLOYEES.READ)
	const canSearchTickets =
		FEATURE_FLAGS.ticketsModule &&
		(hasPermission(PERMISSIONS.TICKETS.READ_LIST) ||
			hasPermission(PERMISSIONS.TICKETS.READ_OWN))
	const canCreateTicket =
		FEATURE_FLAGS.ticketsModule &&
		hasPermission(PERMISSIONS.TICKETS.CREATE) &&
		hasPermission(PERMISSIONS.TICKET_CATALOG.READ_PORTAL)
	const canCreateTodo = hasPermission(PERMISSIONS.TODOS.CREATE)

	const deviceQuery = useMemo(
		() => ({
			serial: trimmedDebounced,
			pageSize: 5
		}),
		[trimmedDebounced]
	)
	const employeeQuery = useMemo(
		() => ({
			name: trimmedDebounced,
			userName: trimmedDebounced,
			lastName: trimmedDebounced,
			pageSize: 5
		}),
		[trimmedDebounced]
	)

	const { data: devicesResponse, isLoading: isFetchingDevices } = useGetAllDevicesInputSearch(
		deviceQuery,
		{ enabled: isLiveSearchReady && canSearchDevices }
	)
	const { data: employeesResponse, isLoading: isFetchingEmployees } = useGetAllEmployees(
		employeeQuery,
		{ enabled: isLiveSearchReady && canSearchEmployees }
	)
	const ticketQuery = useMemo(
		() => ({
			view: hasPermission(PERMISSIONS.TICKETS.READ_LIST) ? ('all' as const) : ('my' as const),
			search: trimmedDebounced,
			page: 1,
			pageSize: 5
		}),
		[hasPermission, trimmedDebounced]
	)
	const { data: ticketsResponse, isLoading: isFetchingTickets } = useTicketsList(
		ticketQuery,
		isLiveSearchReady && canSearchTickets
	)

	const entries = useMemo(
		() =>
			buildPaletteEntries({
				trimmedQuery,
				allCommands,
				recentPaths,
				savedViews,
				isLiveSearchReady,
				canSearchDevices,
				canSearchEmployees,
				canSearchTickets,
				canCreateTicket,
				canCreateTodo,
				devices: devicesResponse?.data,
				employees: employeesResponse?.data,
				tickets: ticketsResponse?.data,
				theme
			}),
		[
			allCommands,
			canCreateTicket,
			canCreateTodo,
			canSearchDevices,
			canSearchEmployees,
			canSearchTickets,
			devicesResponse?.data,
			employeesResponse?.data,
			isLiveSearchReady,
			recentPaths,
			savedViews,
			theme,
			ticketsResponse?.data,
			trimmedQuery
		]
	)

	const groupedSections = useMemo(() => groupPaletteEntries(entries), [entries])
	const clampedIndex = entries.length > 0 ? Math.min(activeIndex, entries.length - 1) : 0

	const scrollActiveItemIntoView = () => {
		window.requestAnimationFrame(() => {
			activeItemRef.current?.scrollIntoView({ block: 'nearest' })
		})
	}

	const handleSelectEntry = (entry: PaletteEntry) => {
		if (entry.group === 'theme') {
			setTheme(entry.preference)
			onClose()
			return
		}
		if (entry.trackRecent) {
			pushRecentPath(entry.path)
		}
		navigateWithFeedback(entry.path)
		onClose()
	}

	const handleHoverEntry = (index: number, entry: PaletteEntry) => {
		setActiveIndex(index)
		if (entry.group !== 'theme') {
			prefetchRoute(entry.path)
		}
	}

	const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
		if (entries.length === 0) return

		if (event.key === 'ArrowDown') {
			event.preventDefault()
			const nextIndex = (clampedIndex + 1) % entries.length
			const nextEntry = entries[nextIndex]
			if (nextEntry && nextEntry.group !== 'theme') prefetchRoute(nextEntry.path)
			setActiveIndex(nextIndex)
			scrollActiveItemIntoView()
		} else if (event.key === 'ArrowUp') {
			event.preventDefault()
			const nextIndex = (clampedIndex - 1 + entries.length) % entries.length
			const nextEntry = entries[nextIndex]
			if (nextEntry && nextEntry.group !== 'theme') prefetchRoute(nextEntry.path)
			setActiveIndex(nextIndex)
			scrollActiveItemIntoView()
		} else if (event.key === 'Enter') {
			event.preventDefault()
			const selected = entries[clampedIndex]
			if (selected) {
				handleSelectEntry(selected)
			}
		}
	}

	const isSearchingLive =
		isLiveSearchReady && (isFetchingDevices || isFetchingEmployees || isFetchingTickets)

	return createPortal(
		<div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
			<button
				type="button"
				tabIndex={-1}
				aria-label="Cerrar buscador rápido"
				onClick={onClose}
				className="fixed inset-0 cursor-default bg-slate-950/55 backdrop-blur-[2px]"
			/>
			<dialog
				open
				aria-modal="true"
				aria-labelledby="command-palette-title"
				className="relative z-10 m-0 flex max-h-[74vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white p-0 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
			>
				<span id="command-palette-title" className="sr-only">
					Paleta de comandos y búsqueda global
				</span>

				<div className="flex items-center gap-2.5 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
					<Search
						className="text-azul dark:text-azul-300 h-4 w-4 shrink-0"
						aria-hidden="true"
					/>
					<input
						ref={inputRef}
						type="text"
						value={query}
						onChange={event => {
							setQuery(event.target.value)
							setActiveIndex(0)
						}}
						onKeyDown={handleInputKeyDown}
						placeholder="Ir a módulo, acción, tema o buscar serial / usuario / ticket..."
						aria-label="Buscar módulo, serial de dispositivo, tema o usuario"
						className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden dark:text-slate-100 dark:placeholder:text-slate-500"
					/>
					{isSearchingLive && (
						<Loader2
							className="text-azul dark:text-azul-300 h-4 w-4 shrink-0 animate-spin"
							aria-label="Buscando en inventario y usuarios"
						/>
					)}
					{query && (
						<button
							type="button"
							onClick={() => {
								setQuery('')
								setActiveIndex(0)
								inputRef.current?.focus()
							}}
							aria-label="Limpiar búsqueda"
							className="cursor-pointer rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
						>
							<X className="h-4 w-4" />
						</button>
					)}
					<button
						type="button"
						onClick={onClose}
						className="cursor-pointer rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
					>
						ESC
					</button>
				</div>

				<CommandPaletteResultsList
					entries={entries}
					groupedSections={groupedSections}
					clampedIndex={clampedIndex}
					activeItemRef={activeItemRef}
					isSearchingLive={isSearchingLive}
					trimmedQuery={trimmedQuery}
					onHoverEntry={handleHoverEntry}
					onSelectEntry={handleSelectEntry}
				/>

				<footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-2 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
					<div className="flex items-center gap-3">
						<span>
							<kbd className="rounded border border-slate-300 bg-white px-1 py-0.5 font-sans dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
								↑↓
							</kbd>{' '}
							Navegar
						</span>
						<span className="inline-flex items-center gap-1">
							<kbd className="inline-flex items-center rounded border border-slate-300 bg-white px-1 py-0.5 font-sans dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
								<CornerDownLeft className="h-2.5 w-2.5" aria-hidden="true" />
							</kbd>{' '}
							Abrir
						</span>
						<span>
							<kbd className="rounded border border-slate-300 bg-white px-1 py-0.5 font-sans dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
								ESC
							</kbd>{' '}
							Cerrar
						</span>
					</div>
					<span>Escribe al menos 2 caracteres para buscar seriales o usuarios</span>
				</footer>
			</dialog>
		</div>,
		document.body
	)
}
