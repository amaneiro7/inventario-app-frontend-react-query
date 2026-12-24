import { lazy, memo, Suspense, useCallback, useMemo, useState } from 'react'
import { getRelativeTime } from '@/shared/lib/utils/getRelativeTime'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/shared/ui/Tabs'
import { UltraVncConnectButton } from '@/entities/devices/devices/infra/ui/DeviceTable/UltraVncConnectButton'
import { type DeviceMonitoringDto } from '@/entities/devices/deviceMonitoring/domain/dto/DeviceMonitoring.dto'

const MonitoringUptimePanel = lazy(() =>
	import('@/widgets/monitoring/Shared/ui/MonitoringUptimePanel').then(m => ({
		default: m.MonitoringUptimePanel
	}))
)
const DetailsDeviceMonitoringModalContent = lazy(() =>
	import('./DetailsDeviceMonitoringModalContent').then(m => ({
		default: m.DetailsDeviceMonitoringModalContent
	}))
)

const DeviceMonitoringModalTitle = lazy(() =>
	import('./DeviceMonitoringModalTitle').then(m => ({ default: m.DeviceMonitoringModalTitle }))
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

export type DeviceMonitoringTab = 'uptime' | 'details'
interface DetailsDeviceMonitoringModalProps {
	device: DeviceMonitoringDto
	onClose: () => void
	/** Controla el tab activo desde el componente padre */
	tab?: DeviceMonitoringTab
	/** Tab inicial cuando se usa en modo no controlado */
	defaultTab?: DeviceMonitoringTab
	/** Callback disparado al cambiar de tab */
	onTabChange?: (tab: DeviceMonitoringTab) => void
}

export const DetailsDeviceMonitoringModal = memo(
	({
		device,
		onClose,
		defaultTab = 'details',
		onTabChange,
		tab
	}: DetailsDeviceMonitoringModalProps) => {
		const [internalTab, setInternalTab] = useState<DeviceMonitoringTab>(defaultTab)
		const isControlled = tab !== undefined
		const activeTab = isControlled ? tab : internalTab

		const handleTabChange = useCallback(
			(value: string) => {
				const nextTab = value as DeviceMonitoringTab
				if (!isControlled) {
					setInternalTab(nextTab)
				}
				onTabChange?.(nextTab)
			},
			[isControlled, onTabChange]
		)

		const {
			employee,
			computerName,
			deviceId,
			ipAddress,
			lastFailed,
			lastScan,
			lastSuccess,
			location,
			status
		} = device

		const timeline = useMemo(
			() => ({
				lastSuccessLabel: lastSuccess ? getRelativeTime(lastSuccess) : 'Nunca en línea',
				lastFailedLabel: lastFailed ? getRelativeTime(lastFailed) : 'Nunca offline',
				lastScanLabel: lastScan ? getRelativeTime(lastScan) : 'Pendiente'
			}),
			[lastSuccess, lastFailed, lastScan]
		)

		const editUrl = `/form/device/edit/${deviceId}`

		return (
			<DetailModalWrapper>
				{/* Header */}
				<DetailModalHeader
					onClose={onClose}
					url={editUrl}
					detailUrl={`/device/${deviceId}`}
					extraActions={
						<UltraVncConnectButton
							ipAddress={ipAddress}
							computerName={computerName}
						/>
					}
				>
					<DeviceMonitoringModalTitle computerName={computerName} status={status} />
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
							<DetailsDeviceMonitoringModalContent
								computerName={computerName}
								employee={employee}
								ipAddress={ipAddress}
								location={location}
								timeline={timeline}
							/>
						</Suspense>
					</TabsContent>
					<TabsContent value="uptime">
						<Suspense
							fallback={<div className="h-48 animate-pulse rounded-md bg-gray-100" />}
						>
							<MonitoringUptimePanel
								kind="device"
								targetId={deviceId}
								enabled={activeTab === 'uptime'}
							/>
						</Suspense>
					</TabsContent>
				</Tabs>
			</DetailModalWrapper>
		)
	}
)

DetailsDeviceMonitoringModal.displayName = 'DetailsDeviceMonitoringModal'
