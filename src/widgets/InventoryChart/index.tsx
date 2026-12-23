import { memo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from '@/shared/ui/Charts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/Card'
import { useGetHistoryDashboard } from '@/entities/history/infra/hook/useGetGeneralDashboard'
import { BASIC_COLORS } from '@/shared/lib/utils/colores'

export const InventoryChart = memo(() => {
	const { historyDashboard, isLoading } = useGetHistoryDashboard()
	if (!historyDashboard || isLoading) {
		return <div className="animate-pulse-medium min-h-140 w-full bg-gray-200" />
	}
	return (
		<Card className="w-full">
			<CardHeader>
				<CardTitle>Modificaciones por mes</CardTitle>
				<CardDescription>Registro de modificaciones de equipos por mes</CardDescription>
			</CardHeader>
			<CardContent>
				{historyDashboard.lastThreeMonths.length === 0 ? (
					<div className="text-muted-foreground flex h-96 w-full items-center justify-center text-sm">
						No hay datos de actividad de dispositivos disponibles para tu alcance actual.
					</div>
				) : (
					<div className="h-96 w-full">
						<BarChart
							data={historyDashboard.lastThreeMonths}
							style={{
								flex: '1 1 0%',
								width: '100%',
								maxHeight: '100%',
								aspectRatio: 1
							}}
							responsive
						>
							<CartesianGrid strokeDasharray="3 3" opacity={0.2} />
							<XAxis dataKey="name" tick={{ fontSize: 12 }} />
							<YAxis tick={{ fontSize: 12 }} />
							<Tooltip
								contentStyle={{
									backgroundColor: 'white',
									borderRadius: '8px',
									boxShadow:
										'0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
									border: '1px solid #e2e8f0'
								}}
							/>
							<Legend />
							<Bar
								dataKey="Computadoras"
								fill={BASIC_COLORS.azul}
								radius={[4, 4, 0, 0]}
							/>
							<Bar dataKey="Laptops" fill={BASIC_COLORS.verde} radius={[4, 4, 0, 0]} />
							<Bar
								dataKey="All in One"
								fill={BASIC_COLORS.naranja}
								radius={[4, 4, 0, 0]}
							/>
						</BarChart>
					</div>
				)}
			</CardContent>
		</Card>
	)
})

InventoryChart.displayName = 'InventoryChart'
