import { memo } from 'react'
import { COLOR_THRESHOLDS, NO_DATA_COLOR } from '../../../../shared/lib/constants/map-colors'
import Typography from '@/shared/ui/Typography'
import { MapLegendList } from '../../MapChart/ui/MapLegend'

export const StatusLegend = memo(() => {
	return (
		<figcaption className="border-border bg-card text-card-foreground w-fit rounded-lg border p-3 shadow-md">
			<Typography
				id="legend-title"
				weight="medium"
				variant="p"
				option="tiny"
				className="mb-2"
			>
				Estado de Equipos Online
			</Typography>
			<ul className="flex gap-2 space-y-1 text-xs">
				{COLOR_THRESHOLDS.map(item => (
					<MapLegendList
						key={`legend-${item.color}`}
						color={item.color}
						label={item.label}
					/>
				))}
				<MapLegendList color={NO_DATA_COLOR} label="Sin datos" />
			</ul>
		</figcaption>
	)
})

StatusLegend.displayName = 'StatusLegend'
