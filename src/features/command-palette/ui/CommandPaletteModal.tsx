import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
	ArrowRight,
	Bookmark,
	Clock,
	Compass,
	CornerDownLeft,
	Laptop,
	Loader2,
	Monitor,
	Moon,
	Search,
	Sun,
	User,
	X
} from 'lucide-react'
import { prefetchRoute } from '@/app/providers/routes/routePrefetch'
import { useTheme } from '@/app/providers/ThemeContext'
import { PERMISSIONS } from '@/shared/config/permissions'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { useTransitionNavigate } from '@/shared/lib/navigation/useTransitionNavigate'
import { cn } from '@/shared/lib/utils'
import { type ThemePreference } from '@/shared/lib/theme/themeUtils'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { useGetAllDevicesInputSearch } from '@/entities/devices/devices/infra/hook/useGetAllDevicesInputSearch'
import { useGetAllEmployees } from '@/entities/employee/employee/infra/hook/useGetAllEmployee'
import {
	buildNavigationCommands,
	filterNavigationCommands,
	normalizeSearchText,
	pushRecentPath,
	readRecentPaths
} from '../model/commandCatalog'
import {
	buildSavedViewUrl,
	readAllSavedFilterViews
} from '@/features/saved-filters/model/savedFiltersStorage'

interface CommandPaletteModalProps {
	onClose: () => void
}

type PaletteEntry =
	| {
			key: string
			group: 'recent' | 'route'
			title: string
			subtitle: string
			badge: string
			path: string
			trackRecent: true
	  }
	| {
			key: string
			group: 'savedView'
			title: string
			subtitle: string
			badge: string
			path: string
			trackRecent: false
	  }
	| {
			key: string
			group: 'device'
			title: string
			subtitle: string
			badge: string
			path: string
			trackRecent: false
	  }
	| {
			key: string
			group: 'employee'
			title: string
			subtitle: string
			badge: string
			path: string
			trackRecent: false
	  }
	| {
			key: string
			group: 'theme'
			title: string
			subtitle: string
			badge: string
			preference: ThemePreference
	  }

const SECTION_LABELS: Record<PaletteEntry['group'], string> = {
	recent: 'Recientes',
	savedView: 'Vistas Guardadas',
	route: 'Rutas y Módulos',
	device: 'Dispositivos (por serial)',
	employee: 'Empleados y Usuarios',
	theme: 'Apariencia y Tema'
}

const THEME_COMMAND_DEFINITIONS: ReadonlyArray<{
	preference: ThemePreference
	title: string
	subtitle: string
	keywords: string
}> = [
	{
		preference: 'dark',
		title: 'Activar modo oscuro',
		subtitle: 'Cambiar la interfaz a tema oscuro',
		keywords: 'oscuro dark tema modo apariencia noche'
	},
	{
		preference: 'light',
		title: 'Activar modo claro',
		subtitle: 'Cambiar la interfaz a tema claro',
		keywords: 'claro light tema modo apariencia dia'
	},
	{
		preference: 'system',
		title: 'Usar tema del sistema',
		subtitle: 'Sincronizar automáticamente con tu sistema operativo',
		keywords: 'sistema system auto tema modo apariencia'
	}
]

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

	const entries = useMemo<PaletteEntry[]>(() => {
		const result: PaletteEntry[] = []

		if (!trimmedQuery) {
			const commandByPath = new Map(allCommands.map(cmd => [cmd.path, cmd]))
			const recentSet = new Set<string>()

			for (const path of recentPaths) {
				const matched = commandByPath.get(path)
				if (!matched) continue
				recentSet.add(matched.path)
				result.push({
					key: `recent-${matched.id}`,
					group: 'recent',
					title: matched.title,
					subtitle: matched.desc,
					badge: matched.category,
					path: matched.path,
					trackRecent: true
				})
			}

			for (const view of savedViews.slice(0, 4)) {
				result.push({
					key: `saved-view-${view.id}`,
					group: 'savedView',
					title: view.name,
					subtitle: `Vista guardada en ${view.routePath}`,
					badge: `${Object.keys(view.filters).length} filtro(s)`,
					path: buildSavedViewUrl(view.routePath, view.filters),
					trackRecent: false
				})
			}

			for (const cmd of allCommands.filter(item => !recentSet.has(item.path)).slice(0, 12)) {
				result.push({
					key: `route-${cmd.id}`,
					group: 'route',
					title: cmd.title,
					subtitle: cmd.desc,
					badge: cmd.category,
					path: cmd.path,
					trackRecent: true
				})
			}

			return result
		}

		const normalizedSearch = normalizeSearchText(trimmedQuery)
		for (const view of savedViews) {
			const viewText = normalizeSearchText(`${view.name} ${view.scope} ${view.routePath}`)
			if (viewText.includes(normalizedSearch)) {
				result.push({
					key: `saved-view-${view.id}`,
					group: 'savedView',
					title: view.name,
					subtitle: `Vista guardada en ${view.routePath}`,
					badge: `${Object.keys(view.filters).length} filtro(s)`,
					path: buildSavedViewUrl(view.routePath, view.filters),
					trackRecent: false
				})
			}
		}

		const matchedRoutes = filterNavigationCommands(allCommands, trimmedQuery).slice(0, 8)
		for (const cmd of matchedRoutes) {
			result.push({
				key: `route-${cmd.id}`,
				group: 'route',
				title: cmd.title,
				subtitle: cmd.desc,
				badge: cmd.category,
				path: cmd.path,
				trackRecent: true
			})
		}

		if (isLiveSearchReady && canSearchDevices) {
			for (const device of devicesResponse?.data ?? []) {
				const brandModel = [device.brand?.name, device.model?.name].filter(Boolean).join(' ')
				const serialLabel = device.serial ? `Serial: ${device.serial}` : 'Sin serial'
				const subtitleParts = [
					brandModel,
					device.location?.name,
					device.employee?.userName ? `Usuario: ${device.employee.userName}` : undefined
				].filter(Boolean)

				result.push({
					key: `device-${device.id}`,
					group: 'device',
					title: `${device.category?.name ?? 'Equipo'} · ${serialLabel}`,
					subtitle: subtitleParts.join(' · ') || 'Ver o editar dispositivo',
					badge: device.status?.name ?? 'Equipo',
					path: `/form/device/edit/${device.id}`,
					trackRecent: false
				})
			}
		}

		if (isLiveSearchReady && canSearchEmployees) {
			for (const employee of employeesResponse?.data ?? []) {
				const fullName =
					[employee.name, employee.lastName].filter(Boolean).join(' ') ||
					employee.userName
				const subtitleParts = [
					employee.userName ? `@${employee.userName}` : undefined,
					employee.cargo?.name,
					employee.location?.name
				].filter(Boolean)

				result.push({
					key: `employee-${employee.id}`,
					group: 'employee',
					title: fullName,
					subtitle: subtitleParts.join(' · ') || 'Ver o editar empleado',
					badge: employee.unidad?.name ?? 'Usuario',
					path: `/form/employee/edit/${employee.id}`,
					trackRecent: false
				})
			}
		}

		const normalizedQuery = trimmedQuery.toLowerCase()
		for (const item of THEME_COMMAND_DEFINITIONS) {
			const searchText = `${item.title} ${item.subtitle} ${item.keywords}`.toLowerCase()
			if (searchText.includes(normalizedQuery)) {
				result.push({
					key: `theme-${item.preference}`,
					group: 'theme',
					title: item.title,
					subtitle: item.subtitle,
					badge: theme === item.preference ? 'Activo' : 'Tema',
					preference: item.preference
				})
			}
		}

		return result
	}, [
		allCommands,
		canSearchDevices,
		canSearchEmployees,
		devicesResponse?.data,
		employeesResponse?.data,
		isLiveSearchReady,
		recentPaths,
		savedViews,
		theme,
		trimmedQuery
	])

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

	const isSearchingLive = isLiveSearchReady && (isFetchingDevices || isFetchingEmployees)

	const groupedSections = useMemo(() => {
		const groups: Array<{ group: PaletteEntry['group']; items: Array<{ entry: PaletteEntry; index: number }> }> = []
		let currentGroup: PaletteEntry['group'] | null = null

		entries.forEach((entry, index) => {
			if (entry.group !== currentGroup) {
				currentGroup = entry.group
				groups.push({ group: entry.group, items: [] })
			}
			groups[groups.length - 1].items.push({ entry, index })
		})

		return groups
	}, [entries])

	const renderEntryIcon = (entry: PaletteEntry) => {
		switch (entry.group) {
			case 'recent':
				return (
					<Clock
						className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500"
						aria-hidden="true"
					/>
				)
			case 'savedView':
				return (
					<Bookmark
						className="text-naranja h-4 w-4 shrink-0"
						aria-hidden="true"
					/>
				)
			case 'device':
				return (
					<Laptop
						className="text-azul dark:text-azul-300 h-4 w-4 shrink-0"
						aria-hidden="true"
					/>
				)
			case 'employee':
				return <User className="text-naranja h-4 w-4 shrink-0" aria-hidden="true" />
			case 'theme':
				if (entry.preference === 'dark') {
					return <Moon className="text-azul-500 h-4 w-4 shrink-0" aria-hidden="true" />
				}
				if (entry.preference === 'light') {
					return <Sun className="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
				}
				return (
					<Monitor
						className="text-azul dark:text-azul-300 h-4 w-4 shrink-0"
						aria-hidden="true"
					/>
				)
			case 'route':
			default:
				return (
					<Compass
						className="text-azul dark:text-azul-300 h-4 w-4 shrink-0"
						aria-hidden="true"
					/>
				)
		}
	}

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
						placeholder="Ir a módulo, tema o buscar por serial / usuario..."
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

				<div className="flex-1 overflow-y-auto p-2">
					{entries.length === 0 ? (
						<div className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
							{isSearchingLive
								? 'Buscando coincidencias...'
								: `No se encontraron resultados para "${trimmedQuery}".`}
						</div>
					) : (
						<div className="space-y-3">
							{groupedSections.map(section => (
								<section key={section.group} aria-label={SECTION_LABELS[section.group]}>
									<p className="px-2.5 py-1 text-[11px] font-bold tracking-wider text-slate-400 uppercase dark:text-slate-500">
										{SECTION_LABELS[section.group]}
									</p>
									<ul className="space-y-0.5">
										{section.items.map(({ entry, index }) => {
											const isActive = index === clampedIndex
											return (
												<li key={entry.key}>
													<button
														ref={isActive ? activeItemRef : undefined}
														type="button"
														onMouseEnter={() => {
															setActiveIndex(index)
															if (entry.group !== 'theme') {
																prefetchRoute(entry.path)
															}
														}}
														onClick={() => handleSelectEntry(entry)}
														className={cn(
															'flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors',
															isActive
																? 'bg-azul/10 text-azul dark:bg-azul-900/50 dark:text-azul-200'
																: 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
														)}
													>
														<div className="flex min-w-0 flex-1 items-center gap-2.5">
															{renderEntryIcon(entry)}
															<div className="min-w-0 flex-1">
																<p className="truncate text-xs font-semibold">
																	{entry.title}
																</p>
																<p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
																	{entry.subtitle}
																</p>
															</div>
														</div>
														<div className="flex shrink-0 items-center gap-2">
															<span
																className={cn(
																	'hidden rounded px-2 py-0.5 text-[10px] font-medium sm:inline-block',
																	entry.group === 'theme' &&
																		entry.badge === 'Activo'
																		? 'bg-naranja/15 text-naranja dark:bg-naranja/20'
																		: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
																)}
															>
																{entry.badge}
															</span>
															<ArrowRight
																className={cn(
																	'h-3.5 w-3.5 transition-opacity',
																	isActive
																		? 'text-azul dark:text-azul-300 opacity-100'
																		: 'opacity-0'
																)}
																aria-hidden="true"
															/>
														</div>
													</button>
												</li>
											)
										})}
									</ul>
								</section>
							))}
						</div>
					)}
				</div>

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
