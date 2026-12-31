import { type MouseEvent, useCallback, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
	canAccessNavItem,
	findActiveGlpiGroupId,
	glpiNavigationGroups
} from '@/app/providers/routes/navigation'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { useNavigationProgressStore } from '@/shared/lib/navigation/useNavigationProgressStore'
import { useTransitionNavigate } from '@/shared/lib/navigation/useTransitionNavigate'

function isModifiedClick(event: MouseEvent<HTMLAnchorElement>): boolean {
	return (
		event.metaKey ||
		event.ctrlKey ||
		event.shiftKey ||
		event.altKey ||
		event.button !== 0
	)
}

interface UseSidebarNavigationProps {
	collapsed: boolean
	isMobile: boolean
	onToggleCollapse: () => void
	onCloseMobile: () => void
}

export function useSidebarNavigation({
	collapsed,
	isMobile,
	onToggleCollapse,
	onCloseMobile
}: UseSidebarNavigationProps) {
	const location = useLocation()
	const { navigateWithFeedback } = useTransitionNavigate()
	const pendingPath = useNavigationProgressStore(state => state.pendingPath)
	const { hasPermission, allowedCategoryIds } = usePermissionCheck()

	const visibleGroups = useMemo(() => {
		return glpiNavigationGroups
			.map(group => ({
				...group,
				navs: group.navs.filter(item =>
					canAccessNavItem(item, hasPermission, allowedCategoryIds)
				)
			}))
			.filter(group => group.navs.length > 0)
	}, [hasPermission, allowedCategoryIds])

	const activeGroupId = useMemo(
		() => findActiveGlpiGroupId(location.pathname, visibleGroups),
		[location.pathname, visibleGroups]
	)

	const [toggledGroups, setToggledGroups] = useState<Record<string, boolean>>({})

	const isGroupExpanded = useCallback(
		(groupId: string): boolean => {
			if (groupId in toggledGroups) {
				return toggledGroups[groupId]
			}
			if (activeGroupId) {
				return activeGroupId === groupId
			}
			return groupId === (visibleGroups[0]?.id ?? 'assets')
		},
		[toggledGroups, activeGroupId, visibleGroups]
	)

	const toggleGroup = useCallback(
		(groupId: string) => {
			const currentlyExpanded = isGroupExpanded(groupId)
			if (collapsed && !isMobile) {
				onToggleCollapse()
				setToggledGroups(prev => ({ ...prev, [groupId]: true }))
				return
			}
			setToggledGroups(prev => ({ ...prev, [groupId]: !currentlyExpanded }))
		},
		[collapsed, isMobile, isGroupExpanded, onToggleCollapse]
	)

	const handleLinkClick = useCallback(
		(event: MouseEvent<HTMLAnchorElement>, path: string) => {
			if (isModifiedClick(event)) return
			event.preventDefault()
			if (isMobile) onCloseMobile()
			navigateWithFeedback(path)
		},
		[isMobile, onCloseMobile, navigateWithFeedback]
	)

	return {
		pathname: location.pathname,
		pendingPath,
		visibleGroups,
		activeGroupId,
		isGroupExpanded,
		toggleGroup,
		handleLinkClick
	}
}
