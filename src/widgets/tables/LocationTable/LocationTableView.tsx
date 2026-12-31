import { Link } from 'react-router-dom'
import { ExternalLink, Eye, MapPin, Pencil } from 'lucide-react'
import { type LocationDto } from '@/entities/locations/locations/domain/dto/Location.dto'
import { type LocationStatusByName } from '@/entities/locations/locationStatus/domain/entity/LocationStatusOptionsByName'
import { buildGoogleMapsUrl } from '@/entities/locations/site/lib/buildGoogleMapsUrl'
import { type OrderBy } from '@/entities/shared/domain/criteria/OrderBy'
import { type OrderType } from '@/entities/shared/domain/criteria/OrderType'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { cn } from '@/shared/lib/utils'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableCellEmpty } from '@/shared/ui/Table/TableCellEmpty'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TablePageWrapper } from '@/shared/ui/Table/TablePageWrapper'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableScrollContainer } from '@/shared/ui/Table/TableScrollContainer'
import { LOCATION_STATUS_CONFIG } from './locationStatusConfig'

interface LocationTableViewProps {
	locations: LocationDto[]
	showSkeletons: boolean
	skeletonCount: number
	isRefreshing: boolean
	isStaleData: boolean
	orderBy?: Primitives<OrderBy>
	orderType?: Primitives<OrderType>
	handleSort: (field: string) => Promise<void>
}

export function LocationTableView({
	locations,
	showSkeletons,
	skeletonCount,
	isRefreshing,
	isStaleData,
	orderBy,
	orderType,
	handleSort
}: LocationTableViewProps) {
	return (
		<TablePageWrapper>
			<TableScrollContainer
				isFetching={isRefreshing}
				isStaleData={isStaleData}
				className="border-border/70 bg-card rounded-xl border shadow-xs"
			>
				<Table className="w-full" isFetching={isStaleData}>
					<TableHeader>
						<TableRow>
							<TableHead
								size="xLarge"
								orderByField="name"
								orderBy={orderBy}
								orderType={orderType}
								handleSort={handleSort}
							>
								Nombre
							</TableHead>
							<TableHead
								size="medium"
								orderByField="typeOfSiteId"
								orderBy={orderBy}
								orderType={orderType}
								handleSort={handleSort}
							>
								Tipo
							</TableHead>
							<TableHead
								size="small"
								orderByField="locationStatusId"
								orderBy={orderBy}
								orderType={orderType}
								handleSort={handleSort}
							>
								Estatus
							</TableHead>
							<TableHead
								orderByField="regionId"
								orderBy={orderBy}
								orderType={orderType}
								handleSort={handleSort}
								size="large"
							>
								Ubicación
							</TableHead>
							<TableHead size="xLarge">Dirección</TableHead>
							<TableHead
								size="medium"
								orderByField="subnet"
								orderBy={orderBy}
								orderType={orderType}
								handleSort={handleSort}
							>
								Subnet / ISP
							</TableHead>
							<TableHead size="medium" stickyRight className="text-right">
								Acciones
							</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{showSkeletons ? (
							Array.from({ length: Math.min(skeletonCount, 10) }).map((_, index) => (
								<TableRow key={`loc-row-skeleton-${index}`}>
									<TableCell size="auto" colSpan={7}>
										<div className="bg-muted h-4 w-full animate-pulse rounded" />
									</TableCell>
								</TableRow>
							))
						) : locations.length === 0 ? (
							<TableCellEmpty />
						) : (
							locations.map(location => {
								const statusName = location.locationStatus?.name || 'Desconocido'
								const statusConfig = LOCATION_STATUS_CONFIG[
									statusName as LocationStatusByName
								] || {
									colorClass: '',
									textColorClass: 'text-gray-700 dark:text-slate-300',
									icon: MapPin,
									displayName: statusName
								}
								const StatusIcon = statusConfig.icon
								const mapsLink = buildGoogleMapsUrl(location.site)
								const cityState = [
									location.site?.city?.name,
									location.site?.city?.state?.name
								]
									.filter(Boolean)
									.join(', ')

								return (
									<TableRow key={location.id}>
										<TableCell size="xLarge" className="py-1.5 whitespace-normal">
											<Link
												to={`/location/${encodeURIComponent(location.id)}`}
												className="text-azul dark:text-azul-300 text-xs font-semibold hover:underline"
											>
												{location.name}
											</Link>
											{location.agencyClassification && (
												<div className="text-muted-foreground text-[11px]">
													{location.agencyClassification}
												</div>
											)}
										</TableCell>
										<TableCell size="medium" className="text-xs">
											{location.typeOfSite?.name || '—'}
										</TableCell>
										<TableCell size="small">
											<span
												className={cn(
													'inline-flex items-center gap-1 text-xs font-medium',
													statusConfig.textColorClass
												)}
											>
												<StatusIcon
													className="h-3.5 w-3.5 shrink-0"
													aria-hidden="true"
												/>
												{statusConfig.displayName}
											</span>
										</TableCell>
										<TableCell size="large" className="py-1.5 whitespace-normal">
											<div className="text-xs font-medium">
												{cityState || '—'}
											</div>
											{location.site?.city?.state?.region?.name && (
												<div className="text-muted-foreground text-[11px]">
													{location.site.city.state.region.name}
												</div>
											)}
										</TableCell>
										<TableCell
											size="xLarge"
											title={location.site?.address}
											className="py-1.5 text-xs whitespace-normal"
										>
											<span className="line-clamp-2">
												{location.site?.address || '—'}
											</span>
										</TableCell>
										<TableCell size="medium" className="py-1.5 whitespace-normal">
											<div className="font-mono text-xs">
												{location.subnet ?? 'N/A'}
											</div>
											{location.ispLinks.length > 0 && (
												<div className="text-muted-foreground line-clamp-1 text-[11px]">
													{location.ispLinks
														.map(link => link.name)
														.join(', ')}
												</div>
											)}
										</TableCell>
										<TableCell
											size="medium"
											align="right"
											stickyRight
											className="pe-2"
										>
											<div className="flex items-center justify-end gap-1">
												{mapsLink && (
													<a
														href={mapsLink.url}
														target="_blank"
														rel="noopener noreferrer"
														aria-label={`Abrir ${location.name} en Google Maps`}
														title={
															mapsLink.mode === 'coordinates'
																? 'Abrir ubicación exacta en Google Maps'
																: 'Buscar dirección en Google Maps'
														}
														className="text-azul hover:bg-azul/10 dark:text-azul-300 inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors"
													>
														<MapPin
															className="h-4 w-4"
															aria-hidden="true"
														/>
														<ExternalLink
															className="sr-only"
															aria-hidden="true"
														/>
													</a>
												)}
												<Link
													to={`/location/${encodeURIComponent(location.id)}`}
													aria-label={`Ver ficha de ${location.name}`}
													title="Ver ficha completa"
													className="text-foreground hover:bg-muted inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors"
												>
													<Eye className="h-4 w-4" aria-hidden="true" />
												</Link>
												<Link
													to={`/form/location/edit/${encodeURIComponent(location.id)}`}
													aria-label={`Editar ${location.name}`}
													title="Editar ubicación"
													className="text-azul hover:bg-azul/10 dark:text-azul-300 inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors"
												>
													<Pencil
														className="h-4 w-4"
														aria-hidden="true"
													/>
												</Link>
											</div>
										</TableCell>
									</TableRow>
								)
							})
						)}
					</TableBody>
				</Table>
			</TableScrollContainer>
		</TablePageWrapper>
	)
}
