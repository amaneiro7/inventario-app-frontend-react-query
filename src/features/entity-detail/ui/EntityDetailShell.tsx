import { type ReactNode } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import Button from '@/shared/ui/Button'
import { LinkAsButton } from '@/shared/ui/Button/LinkAsButton'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { DetailsWrapper } from '@/shared/ui/DetailsWrapper/DetailsWrapper'
import { DynamicBreadcrumb } from '@/shared/ui/DynamicBreadcrumb'
import { Icon, type IconName } from '@/shared/ui/icon/Icon'
import { PageTitle } from '@/shared/ui/PageTitle'
import { Seo } from '@/shared/ui/Seo'

interface BreadcrumbSegment {
	label: string
	href?: string
}

interface EntityDetailShellProps {
	seoTitle: string
	seoDescription: string
	pageTitle: string
	breadcrumbs: (string | BreadcrumbSegment)[]
	entityHeading?: string
	entitySubtitle?: string
	headingIcon?: IconName
	badges?: ReactNode
	isLoading: boolean
	isError: boolean
	isNotFound: boolean
	isForbidden?: boolean
	hasData: boolean
	onRetry: () => void
	backPath: string
	backLabel: string
	editPath?: string
	editState?: Record<string, unknown>
	canEdit?: boolean
	extraActions?: ReactNode
	notFoundTitle?: string
	notFoundMessage?: string
	forbiddenTitle?: string
	forbiddenMessage?: string
	errorMessage?: string
	children?: ReactNode
}

export function EntityDetailShell({
	seoTitle,
	seoDescription,
	pageTitle,
	breadcrumbs,
	entityHeading,
	entitySubtitle,
	headingIcon = 'info',
	badges,
	isLoading,
	isError,
	isNotFound,
	isForbidden = false,
	hasData,
	onRetry,
	backPath,
	backLabel,
	editPath,
	editState,
	canEdit = false,
	extraActions,
	notFoundTitle = 'Registro no encontrado',
	notFoundMessage = 'No existe información para el identificador solicitado o fue eliminado.',
	forbiddenTitle = 'Acceso restringido',
	forbiddenMessage = 'No tienes permiso para acceder a este registro según tu política de acceso.',
	errorMessage = 'Ocurrió un error al consultar la ficha del registro.',
	children
}: EntityDetailShellProps) {
	return (
		<>
			<Seo title={seoTitle} description={seoDescription} />
			<DynamicBreadcrumb segments={breadcrumbs} />
			<PageTitle title={pageTitle} />

			<DetailsWrapper>
				{isLoading ? (
					<output
						aria-label="Cargando ficha de detalle"
						className="block space-y-4"
					>
						<div className="bg-card border-border/70 h-28 animate-pulse rounded-2xl border p-4" />
						<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
							<div className="bg-card border-border/70 h-52 animate-pulse rounded-2xl border p-4" />
							<div className="bg-card border-border/70 h-52 animate-pulse rounded-2xl border p-4" />
						</div>
					</output>
				) : isForbidden ? (
					<Alert variant="destructive">
						<Icon name="alertCircle" aria-hidden="true" className="h-4 w-4" />
						<AlertTitle as="h2">{forbiddenTitle}</AlertTitle>
						<AlertDescription className="space-y-3">
							<p>{forbiddenMessage}</p>
							<LinkAsButton
								to={backPath}
								text={backLabel}
								color="gray"
								buttonSize="small"
								icon={
									<Icon
										name="chevronDown"
										aria-hidden="true"
										className="h-3.5 w-3.5 rotate-90"
									/>
								}
							/>
						</AlertDescription>
					</Alert>
				) : isNotFound || (!isError && !hasData) ? (
					<Alert variant="warning">
						<Icon name="alertTriangle" aria-hidden="true" className="h-4 w-4" />
						<AlertTitle as="h2">{notFoundTitle}</AlertTitle>
						<AlertDescription className="space-y-3">
							<p>{notFoundMessage}</p>
							<LinkAsButton
								to={backPath}
								text={backLabel}
								color="gray"
								buttonSize="small"
								icon={
									<Icon
										name="chevronDown"
										aria-hidden="true"
										className="h-3.5 w-3.5 rotate-90"
									/>
								}
							/>
						</AlertDescription>
					</Alert>
				) : isError ? (
					<Alert variant="destructive">
						<Icon name="alertCircle" aria-hidden="true" className="h-4 w-4" />
						<AlertTitle as="h2">No se pudo cargar el detalle</AlertTitle>
						<AlertDescription className="flex flex-wrap items-center justify-between gap-3">
							<span>{errorMessage}</span>
							<div className="flex flex-wrap items-center gap-2">
								<LinkAsButton
									to={backPath}
									text={backLabel}
									color="gray"
									buttonSize="small"
								/>
								<Button
									type="button"
									color="blancoRed"
									size="content"
									buttonSize="small"
									text="Reintentar"
									onClick={onRetry}
								/>
							</div>
						</AlertDescription>
					</Alert>
				) : (
					<>
						<DetailsBoxWrapper>
							<div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
								<div className="space-y-2">
									<div className="flex flex-wrap items-center gap-2">
										<Icon
											name={headingIcon}
											aria-hidden="true"
											className="text-azul dark:text-azul-300 h-5 w-5 shrink-0"
										/>
										<h2 className="text-foreground text-xl font-bold tracking-tight">
											{entityHeading || pageTitle}
										</h2>
									</div>
									{entitySubtitle && (
										<p className="text-muted-foreground text-xs">
											{entitySubtitle}
										</p>
									)}
									{badges && (
										<div className="flex flex-wrap items-center gap-2">
											{badges}
										</div>
									)}
								</div>

								<div className="flex flex-wrap items-center gap-2">
									<LinkAsButton
										to={backPath}
										text={backLabel}
										color="gray"
										buttonSize="medium"
									/>
									{extraActions}
									{canEdit && editPath && (
										<LinkAsButton
											to={editPath}
											state={editState}
											text="Editar"
											color="blue"
											buttonSize="medium"
											icon={
												<Icon
													name="edit"
													aria-hidden="true"
													className="h-4 w-4"
												/>
											}
										/>
									)}
								</div>
							</div>
						</DetailsBoxWrapper>

						{children}
					</>
				)}
			</DetailsWrapper>
		</>
	)
}
