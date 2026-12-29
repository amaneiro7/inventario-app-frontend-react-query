import { useState } from 'react'
import { Link } from 'react-router-dom'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import {
	canAccessNavItem,
	navigationByCategory,
	navigationByType,
	SUPPORT_FORMATS_PERMISSIONS
} from '@/app/providers/routes/navigation'
import { prefetchRoute } from '@/app/providers/routes/routePrefetch'
import { HomeIcon } from '@/shared/ui/icon/HomeIcon'
import Typography from '@/shared/ui/Typography'
import { ArrowRightBadgeIcon } from '@/shared/ui/icon/ArrowRightBadge'
import { Icon } from '@/shared/ui/icon/Icon'
import { Switch } from '@/shared/ui/Switch'

type NavViewMode = 'Categoría' | 'Tipo'

const NAV_VIEW_MODE_KEY = 'nav-view-mode'

const getInitialViewMode = (): NavViewMode => {
	try {
		const saved = localStorage.getItem(NAV_VIEW_MODE_KEY)
		if (saved === 'Categoría' || saved === 'Tipo') {
			return saved
		}
	} catch {
		// Ignorar errores de acceso a localStorage
	}
	return 'Categoría'
}

export function Nav() {
	const [viewMode, setViewMode] = useState<NavViewMode>(getInitialViewMode)
	const currentNav = viewMode === 'Categoría' ? navigationByCategory : navigationByType

	const { hasPermission, allowedCategoryIds } = usePermissionCheck()

	return (
		<nav
			id="main-navigation"
			aria-label="Main navigation"
			style={{
				height: 'calc(100vh - 104px)'
			}}
			className="nav-content bg-azul-950/95 fixed top-26 -right-96 z-40 w-96 max-w-2/3 transform-gpu overflow-auto px-8 py-4 text-white transition-transform duration-300 ease-in-out will-change-transform"
		>
			<ul className="space-y-2">
				{/* Home Link */}
				<li>
					<Link
						to="/"
						aria-current="page"
						onMouseEnter={() => prefetchRoute('/')}
						onFocus={() => prefetchRoute('/')}
						className="group/navli font-body hover:text-naranja flex items-center text-center text-base font-semibold tracking-wide transition-colors"
					>
						<HomeIcon className="group-hover/navli:fill-naranja mr-4 h-4 w-4 fill-white transition-colors" />
						Inicio
					</Link>
				</li>
				{/* Payment Schedules Link */}
				<li>
					<Link
						to="/payment-schedules"
						onMouseEnter={() => prefetchRoute('/payment-schedules')}
						onFocus={() => prefetchRoute('/payment-schedules')}
						className="group/navli font-body hover:text-naranja flex items-center text-center text-base font-semibold tracking-wide transition-colors"
					>
						<Icon
							name="calendar"
							className="group-hover/navli:text-naranja mr-4 h-4 w-4 stroke-3 text-white transition-colors"
						/>
						Calendarios de pagos
					</Link>
				</li>
				{/* Employee Signature Link */}
				<li>
					<Link
						to="/employee-signature"
						onMouseEnter={() => prefetchRoute('/employee-signature')}
						onFocus={() => prefetchRoute('/employee-signature')}
						className="group/navli font-body hover:text-naranja flex items-center text-center text-base font-semibold tracking-wide transition-colors"
					>
						<Icon
							name="signature"
							className="group-hover/navli:text-naranja mr-4 h-4 w-4 stroke-3 text-white transition-colors"
						/>
						Generador de firma corporativa
					</Link>
				</li>
				{/* Support Formats Link */}
				{canAccessNavItem({ anyOfPermissions: SUPPORT_FORMATS_PERMISSIONS }, hasPermission) && (
					<li>
						<Link
							to="/support-formats"
							onMouseEnter={() => prefetchRoute('/support-formats')}
							onFocus={() => prefetchRoute('/support-formats')}
							className="group/navli font-body hover:text-naranja flex items-center text-center text-base font-semibold tracking-wide transition-colors"
						>
							<Icon
								name="scrollText"
								className="group-hover/navli:text-naranja mr-4 h-4 w-4 stroke-3 text-white transition-colors"
							/>
							Formatos de soporte
						</Link>
					</li>
				)}
				{/* View Mode Toggle */}
				<li className="flex items-center justify-between py-2">
					<Typography variant="p" weight="semibold" className="text-white">
						{`Ver por ${viewMode}`}
					</Typography>
					<Switch
						checked={viewMode === 'Tipo'}
						onCheckedChange={checked => {
							const nextMode: NavViewMode = checked ? 'Tipo' : 'Categoría'
							setViewMode(nextMode)
							try {
								localStorage.setItem(NAV_VIEW_MODE_KEY, nextMode)
							} catch {
								// Ignorar errores de acceso a localStorage
							}
						}}
						aria-label="Alternar vista del menú por categoría o por tipo"
					/>
				</li>
			</ul>
			{/* Dynamic Navigation Sections */}
			{currentNav.map((navGroup, groupIndex) => {
				const visibleNavs = navGroup.navs.filter(item =>
					canAccessNavItem(item, hasPermission, allowedCategoryIds)
				)

				if (visibleNavs.length === 0) {
					return null
				}

				return (
					<div key={navGroup.label} className="mt-4 first:mt-0">
						<Typography variant="p" weight="semibold" key={navGroup.label}>
							{navGroup.label}
						</Typography>
						<ul className="space-y-0" aria-labelledby={`nav-label-${groupIndex}`}>
							{visibleNavs.map((item, itemindex) => (
								<li key={itemindex}>
									<Link
										to={item.path}
										onMouseEnter={() => prefetchRoute(item.path)}
										onFocus={() => prefetchRoute(item.path)}
										className="font-body hover:text-naranja flex h-8 items-center px-4 py-2 text-left text-xs font-semibold tracking-wide transition-colors"
										aria-label={item.title}
										aria-description={item.desc}
										title={item.desc}
									>
										<ArrowRightBadgeIcon
											className="text-naranja group-hover/subnav:text-naranja mr-2 h-4 w-4 shrink-0 transition-colors"
											aria-hidden="true"
										/>
										{item.title}
									</Link>
								</li>
							))}
						</ul>
					</div>
				)
			})}
		</nav>
	)
}
