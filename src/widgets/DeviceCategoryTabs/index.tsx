import { memo, useMemo } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { isDeviceListRouteAllowed } from '@/features/auth/lib/allowedCategories'
import { cn } from '@/shared/lib/utils'
import { Icon, type IconName } from '@/shared/ui/icon/Icon'

interface DeviceCategoryTabItem {
	id: string
	label: string
	to: string
	icon: IconName
}

const DEVICE_CATEGORY_TABS: readonly DeviceCategoryTabItem[] = [
	{
		id: 'computer',
		label: 'Equipos de Computación',
		to: '/list/computer',
		icon: 'computer'
	},
	{
		id: 'monitor',
		label: 'Monitores',
		to: '/list/monitor',
		icon: 'monitor'
	},
	{
		id: 'printer',
		label: 'Impresoras',
		to: '/list/printer',
		icon: 'printer'
	},
	{
		id: 'finantialprinter',
		label: 'Impresoras Financieras',
		to: '/list/finantialprinter',
		icon: 'printer'
	},
	{
		id: 'parts',
		label: 'Partes y Piezas',
		to: '/list/parts',
		icon: 'hardDrive'
	},
	{
		id: 'power',
		label: 'Energía y Respaldo',
		to: '/list/power',
		icon: 'zap'
	},
	{
		id: 'network',
		label: 'Redes y Telecomunicaciones',
		to: '/list/network',
		icon: 'network'
	}
] as const

export const DeviceCategoryTabs = memo(() => {
	const allowedCategoryIds = useAuthStore(state => state.allowedCategoryIds)
	const visibleTabs = useMemo(
		() =>
			DEVICE_CATEGORY_TABS.filter(tab =>
				isDeviceListRouteAllowed(tab.to, allowedCategoryIds)
			),
		[allowedCategoryIds]
	)

	return (
		<nav
			data-tour="device-category-tabs"
			aria-label="Categorías de dispositivos"
			className="w-full"
		>
			<div className="bg-muted text-muted-foreground inline-flex h-auto w-full flex-wrap items-center gap-1 rounded-xl p-1">
				{visibleTabs.map(tab => (
					<NavLink
						key={tab.id}
						to={tab.to}
						className={({ isActive }) =>
							cn(
								'ring-offset-background focus-visible:ring-ring inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-hidden',
								isActive
									? 'bg-background text-foreground shadow-sm'
									: 'text-muted-foreground hover:bg-background/50 hover:text-foreground'
							)
						}
					>
						<Icon name={tab.icon} aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
						<span>{tab.label}</span>
					</NavLink>
				))}
			</div>
		</nav>
	)
})

DeviceCategoryTabs.displayName = 'DeviceCategoryTabs'
