import { Link } from 'react-router-dom'
import { ExternalLink, MapPin } from 'lucide-react'
import { type LocationDto } from '@/entities/locations/locations/domain/dto/Location.dto'
import { type LocationStatusByName } from '@/entities/locations/locationStatus/domain/entity/LocationStatusOptionsByName'
import { buildGoogleMapsUrl } from '@/entities/locations/site/lib/buildGoogleMapsUrl'
import { cn } from '@/shared/lib/utils'
import { InfoBox } from '@/shared/ui/InfoBox/InfoBox'
import { InfoBoxText } from '@/shared/ui/InfoBox/InfoBoxText'
import { InfoBoxTitle } from '@/shared/ui/InfoBox/InfoBoxTitle'
import { LocationInfoBoxSkeleton } from '@/shared/ui/skeletons/SkeletonInfoBox'
import { LOCATION_STATUS_CONFIG } from './locationStatusConfig'

interface LocationCardsViewProps {
	locations: LocationDto[]
	showSkeletons: boolean
	skeletonCount: number
	isStaleData: boolean
}

export function LocationCardsView({
	locations,
	showSkeletons,
	skeletonCount,
	isStaleData
}: LocationCardsViewProps) {
	return (
		<section
			aria-busy={isStaleData ? 'true' : undefined}
			className={cn(
				'grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-8 transition-opacity duration-150',
				isStaleData && 'cursor-progress opacity-60'
			)}
		>
			{showSkeletons ? (
				Array.from({ length: skeletonCount }).map((_, index) => (
					<LocationInfoBoxSkeleton key={`location-skeleton-${index}`} />
				))
			) : locations.length === 0 ? (
				<output className="text-muted-foreground col-span-full block py-8 text-center">
					<MapPin
						className="text-muted-foreground/70 mx-auto mb-4 h-12 w-12"
						aria-hidden="true"
					/>
					<p className="mb-2 text-lg font-semibold">No se encontraron ubicaciones.</p>
					<p>Intenta ajustar tus filtros o agrega nuevas ubicaciones.</p>
				</output>
			) : (
				locations.map(location => {
					const statusName = location.locationStatus?.name || 'Desconocido'
					const statusConfig = LOCATION_STATUS_CONFIG[
						statusName as LocationStatusByName
					] || {
						colorClass: 'bg-gray-50 border-gray-300 dark:bg-card dark:border-border',
						textColorClass: 'text-gray-700 dark:text-slate-300',
						icon: MapPin,
						displayName: statusName
					}
					const StatusIcon = statusConfig.icon
					const mapsLink = buildGoogleMapsUrl(location.site)

					return (
						<InfoBox key={location.id} className={cn(statusConfig.colorClass)}>
							<InfoBoxTitle
								title={location?.name}
								url={`/form/location/edit/${location?.id}`}
							/>
							<InfoBoxText desc="Tipo" text={location?.typeOfSite?.name} />
							<InfoBoxText
								desc="Estatus"
								text={
									<span
										className={cn(
											'inline-flex items-center gap-1',
											statusConfig.textColorClass
										)}
									>
										<StatusIcon className="h-4 w-4" aria-hidden="true" />
										{statusConfig.displayName}
									</span>
								}
							/>
							<InfoBoxText
								className="flex-1 select-all"
								desc="Dirección"
								text={location?.site?.address}
							/>
							<InfoBoxText
								desc="Región Administrativa"
								text={
									location?.site?.city?.state?.region?.administrativeRegion?.name
								}
							/>
							<InfoBoxText
								desc="Región"
								text={location?.site?.city?.state?.region?.name}
							/>
							<InfoBoxText desc="Estado" text={location?.site?.city?.state?.name} />
							<InfoBoxText desc="Ciudad" text={location?.site?.city?.name} />
							{location?.agencyClassification && (
								<InfoBoxText
									desc="Clasificación de la Agencia"
									text={location.agencyClassification}
								/>
							)}
							{location.ispLinks.length > 0 && (
								<InfoBoxText
									desc="Enlaces ISP"
									text={location.ispLinks.map(link => link.name).join(', ')}
								/>
							)}
							{mapsLink?.mode === 'coordinates' && mapsLink.coordinatesLabel && (
								<InfoBoxText
									desc="Coordenadas"
									text={
										<span className="font-mono text-xs">
											{mapsLink.coordinatesLabel}
										</span>
									}
								/>
							)}
							<InfoBoxText desc="Subnet" text={location?.subnet ?? 'N/A'} />

							<div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-2 dark:border-white/10">
								{mapsLink ? (
									<a
										href={mapsLink.url}
										target="_blank"
										rel="noopener noreferrer"
										title={
											mapsLink.mode === 'coordinates'
												? 'Abrir ubicación exacta en Google Maps'
												: 'Buscar dirección en Google Maps'
										}
										className="text-azul dark:text-azul-300 inline-flex items-center gap-1 text-xs font-medium hover:underline"
									>
										<MapPin className="h-3.5 w-3.5" aria-hidden="true" />
										<span>Google Maps</span>
										<ExternalLink className="h-3 w-3" aria-hidden="true" />
									</a>
								) : (
									<span />
								)}
								{location?.id && (
									<Link
										to={`/location/${encodeURIComponent(location.id)}`}
										className="text-azul dark:text-azul-300 text-xs font-semibold hover:underline"
									>
										Ver ficha completa
									</Link>
								)}
							</div>
						</InfoBox>
					)
				})
			)}
		</section>
	)
}
