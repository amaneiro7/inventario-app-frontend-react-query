import { lazy, memo, Suspense, useCallback, useMemo, useState } from 'react'
import { getRelativeTime } from '@/shared/lib/utils/getRelativeTime'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/shared/ui/Tabs'
import type { LocationMonitoringDto } from '@/entities/locations/locationMonitoring/domain/dto/LocationMonitoring.dto'

const MonitoringUptimePanel = lazy(() =>
	import('@/widgets/monitoring/Shared/ui/MonitoringUptimePanel').then(m => ({
		default: m.MonitoringUptimePanel
	}))
)
const DetailsLocationMonitoringModalContent = lazy(() =>
	import('./DetailsLocationMonitoringModalContent').then(m => ({
		default: m.DetailsLocationMonitoringModalContent
	}))
)

const LocationMonitoringModalTitle = lazy(() =>
	import('./LocationMonitoringModalTitle').then(m => ({
		default: m.LocationMonitoringModalTitle
	}))
)

const DetailModalWrapper = lazy(() =>
	import('@/shared/ui/DescriptionList/DetailModalWrapper').then(m => ({
		default: m.DetailModalWrapper
	}))
)
const DetailModalHeader = lazy(() =>
	import('@/shared/ui/DescriptionList/DetailModalHeader').then(m => ({
		default: m.DetailModalHeader
	}))
)

export type LocationMonitoringTab = 'uptime' | 'details'

interface DetailsLocationMonitoringModalProps {
	location: LocationMonitoringDto
	onClose: () => void
	/** Controla el tab activo desde el componente padre */
	tab?: LocationMonitoringTab
	/** Tab inicial cuando se usa en modo no controlado */
	defaultTab?: LocationMonitoringTab
	/** Callback disparado al cambiar de tab */
	onTabChange?: (tab: LocationMonitoringTab) => void
}

export const DetailsLocationMonitoringModal = memo(
	({
		location,
		onClose,
		tab,
		defaultTab = 'details',
		onTabChange
	}: DetailsLocationMonitoringModalProps) => {
		const [internalTab, setInternalTab] = useState<LocationMonitoringTab>(defaultTab)
		const isControlled = tab !== undefined
		const activeTab = isControlled ? tab : internalTab

		const handleTabChange = useCallback(
			(value: string) => {
				const nextTab = value as LocationMonitoringTab
				if (!isControlled) {
					setInternalTab(nextTab)
				}
				onTabChange?.(nextTab)
			},
			[isControlled, onTabChange]
		)
		const { lastFailed, lastScan, lastSuccess, locationId, name, site, status, subnet } =
			location

		const timeline = useMemo(
			() => ({
				lastSuccessLabel: lastSuccess ? getRelativeTime(lastSuccess) : 'Nunca en línea',
				lastFailedLabel: lastFailed ? getRelativeTime(lastFailed) : 'Nunca offline',
				lastScanLabel: lastScan ? getRelativeTime(lastScan) : 'Pendiente'
			}),
			[lastSuccess, lastFailed, lastScan]
		)

		const editUrl = `/form/location/edit/${locationId}`

		return (
			<DetailModalWrapper>
				{/* Header */}
				<DetailModalHeader
					onClose={onClose}
					url={editUrl}
					detailUrl={locationId ? `/location/${locationId}` : undefined}
				>
					<LocationMonitoringModalTitle locationName={name} status={status} />
				</DetailModalHeader>
				<Tabs value={activeTab} onValueChange={handleTabChange}>
					<TabsList className="px-2 pt-2">
						<TabsTrigger value="details">Detalles</TabsTrigger>
						<TabsTrigger value="uptime">Uptime</TabsTrigger>
					</TabsList>

					<TabsContent value="details">
						<Suspense
							fallback={<div className="h-48 animate-pulse rounded-md bg-gray-100" />}
						>
							<DetailsLocationMonitoringModalContent
								name={name}
								site={site}
								subnet={subnet}
								timeline={timeline}
							/>
						</Suspense>
					</TabsContent>
					<TabsContent value="uptime">
						<Suspense
							fallback={<div className="h-48 animate-pulse rounded-md bg-gray-100" />}
						>
							<MonitoringUptimePanel
								kind="location"
								targetId={locationId}
								enabled={activeTab === 'uptime'}
							/>
						</Suspense>
					</TabsContent>
				</Tabs>
			</DetailModalWrapper>
		)
	}
)

DetailsLocationMonitoringModal.displayName = 'DetailsLocationMonitoringModal'
