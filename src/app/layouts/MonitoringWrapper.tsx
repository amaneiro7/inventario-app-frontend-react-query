import { memo } from 'react'
import { Navigate, useLocation, useOutletContext } from 'react-router-dom'
import { monitoringIndexPath } from './constants/MONITORING_ROUTES_METADATA'
import { MonitoringWrapperRender } from './MonitoringWrapperRender'
import type { RouterMetadata } from './types/metaData'

/**
 * `MonitoringWrapper`
 * @component
 * @description Componente de layout que envuelve las páginas de monitoreo.
 * Proporciona un título de página dinámico, breadcrumbs, optimización SEO y un contenedor de estilo (`DetailsWrapper`).
 */
const MonitoringWrapper = memo(() => {
	const { pathname } = useLocation()
	const isMonitoringBaseIndex = pathname === monitoringIndexPath
	const availableSubRoutesMetadata = useOutletContext<RouterMetadata[]>()

	if (isMonitoringBaseIndex && availableSubRoutesMetadata?.length === 0) {
		return <Navigate to="/403" replace />
	}

	return (
		<MonitoringWrapperRender
			isMonitoringBaseIndex={isMonitoringBaseIndex}
			pathname={pathname}
		/>
	)
})

MonitoringWrapper.displayName = 'MonitoringWrapper'

export default MonitoringWrapper
