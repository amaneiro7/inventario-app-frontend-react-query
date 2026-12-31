import { useRef, useState } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge, type BadgeProps } from '@/shared/ui/Badge'
import { BasicStatCard } from '@/shared/ui/BasicStatCard'
import Button, { IconButton } from '@/shared/ui/Button'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { DetailsWrapper } from '@/shared/ui/DetailsWrapper/DetailsWrapper'
import { DynamicBreadcrumb } from '@/shared/ui/DynamicBreadcrumb'
import { Icon } from '@/shared/ui/icon/Icon'
import { CompactInput } from '@/shared/ui/Input/CompactField'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { Input } from '@/shared/ui/Input/Input'
import { ConfirmationModal } from '@/shared/ui/Modal/ConfirmationModal'
import { Dialog, type ModalRef } from '@/shared/ui/Modal/Modal'
import { PageTitle } from '@/shared/ui/PageTitle'
import { Seo } from '@/shared/ui/Seo'
import { Switch } from '@/shared/ui/Switch'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TablePageWrapper } from '@/shared/ui/Table/TablePageWrapper'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableScrollContainer } from '@/shared/ui/Table/TableScrollContainer'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/Tabs'
import Typography from '@/shared/ui/Typography'

const COLOR_TOKENS = [
	{ name: 'background', cls: 'bg-background border-border', text: 'text-foreground' },
	{ name: 'card', cls: 'bg-card border-border', text: 'text-card-foreground' },
	{ name: 'muted', cls: 'bg-muted border-border', text: 'text-muted-foreground' },
	{ name: 'azul (marca)', cls: 'bg-azul border-azul', text: 'text-white' },
	{ name: 'naranja (acento)', cls: 'bg-naranja border-naranja', text: 'text-white' },
	{ name: 'verde (éxito)', cls: 'bg-verde border-verde', text: 'text-white' },
	{ name: 'rojo (peligro)', cls: 'bg-rojo border-rojo', text: 'text-white' }
] as const

const BADGE_VARIANTS: Array<{ variant: BadgeProps['variant']; label: string }> = [
	{ variant: 'default', label: 'default' },
	{ variant: 'secondary', label: 'secondary' },
	{ variant: 'outline', label: 'outline' },
	{ variant: 'neutral', label: 'neutral' },
	{ variant: 'info-soft', label: 'info-soft' },
	{ variant: 'success-soft', label: 'success-soft' },
	{ variant: 'warning-soft', label: 'warning-soft' },
	{ variant: 'danger-soft', label: 'danger-soft' }
]

const BUTTON_COLORS = [
	'blue',
	'orange',
	'green',
	'red',
	'gray',
	'outline',
	'blanco',
	'ghost'
] as const

export default function DesignSystem() {
	const modalRef = useRef<ModalRef>(null)
	const [inputValue, setInputValue] = useState('Valor de ejemplo')
	const [compactValue, setCompactValue] = useState('')
	const [selectValue, setSelectValue] = useState('opt-1')
	const [switchOn, setSwitchOn] = useState(true)

	return (
		<>
			<Seo
				title="Design System Showcase"
				description="Catálogo interno de tokens, tipografía y componentes del Design System."
			/>
			<DynamicBreadcrumb segments={['Administración', 'Design System']} />
			<PageTitle title="Design System — Catálogo de Componentes" />

			<DetailsWrapper>
				<Tabs defaultValue="tokens" className="w-full space-y-5">
					<TabsList className="flex h-auto w-full flex-wrap justify-start gap-1">
						<TabsTrigger value="tokens">Tokens y Tipografía</TabsTrigger>
						<TabsTrigger value="actions">Botones y Badges</TabsTrigger>
						<TabsTrigger value="forms">Formularios</TabsTrigger>
						<TabsTrigger value="feedback">Alertas, Tablas y Modales</TabsTrigger>
					</TabsList>

					<TabsContent value="tokens" className="space-y-4">
						<DetailsBoxWrapper className="space-y-4">
							<Typography variant="h2" color="azul" className="dark:text-azul-300">
								Tokens Semánticos (Claro / Oscuro)
							</Typography>
							<div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
								{COLOR_TOKENS.map(token => (
									<div
										key={token.name}
										className={`rounded-xl border p-4 shadow-xs ${token.cls}`}
									>
										<p className={`text-xs font-semibold ${token.text}`}>
											{token.name}
										</p>
									</div>
								))}
							</div>
						</DetailsBoxWrapper>

						<DetailsBoxWrapper className="space-y-3">
							<Typography variant="h2" color="azul" className="dark:text-azul-300">
								Tipografía
							</Typography>
							<Typography variant="h1">Heading 1 — Título principal</Typography>
							<Typography variant="h2">Heading 2 — Sección</Typography>
							<Typography variant="h3">Heading 3 — Subsección</Typography>
							<Typography variant="p">
								Párrafo estándar con contraste semántico del tema activo.
							</Typography>
							<Typography variant="p" option="small" color="gray-600">
								Texto secundario pequeño (`option=&quot;small&quot;`).
							</Typography>
						</DetailsBoxWrapper>
					</TabsContent>

					<TabsContent value="actions" className="space-y-4">
						<DetailsBoxWrapper className="space-y-4">
							<Typography variant="h2" color="azul" className="dark:text-azul-300">
								Botones (`Button` e `IconButton`)
							</Typography>
							<div className="flex flex-wrap items-center gap-2.5">
								{BUTTON_COLORS.map(color => (
									<Button
										key={color}
										type="button"
										color={color}
										size="content"
										buttonSize="medium"
										text={`color="${color}"`}
									/>
								))}
								<IconButton
									type="button"
									color="ghost"
									label="Editar ejemplo"
									icon={<Icon name="edit" className="h-4 w-4" aria-hidden />}
								/>
							</div>
						</DetailsBoxWrapper>

						<DetailsBoxWrapper className="space-y-4">
							<Typography variant="h2" color="azul" className="dark:text-azul-300">
								Badges
							</Typography>
							<div className="flex flex-wrap items-center gap-2">
								{BADGE_VARIANTS.map(item => (
									<Badge key={item.label} variant={item.variant} size="md">
										{item.label}
									</Badge>
								))}
							</div>
						</DetailsBoxWrapper>
					</TabsContent>

					<TabsContent value="forms" className="space-y-4">
						<DetailsBoxWrapper className="space-y-4">
							<Typography variant="h2" color="azul" className="dark:text-azul-300">
								Inputs y Controles
							</Typography>
							<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
								<Input
									id="ds-input"
									name="dsInput"
									label="Input estándar (label flotante)"
									placeholder="Placeholder visible al enfocar"
									value={inputValue}
									onChange={e => setInputValue(e.target.value)}
								/>
								<Input
									id="ds-input-error"
									name="dsInputError"
									label="Input con error"
									value=""
									error
									errorMessage="Este campo es obligatorio."
									onChange={() => {}}
								/>
								<CompactInput
									id="ds-compact"
									label="CompactInput (filtros)"
									placeholder="Buscar registro..."
									value={compactValue}
									onChange={setCompactValue}
								/>
								<FloatingSelect
									id="ds-select"
									label="FloatingSelect"
									value={selectValue}
									onChange={e => setSelectValue(e.target.value)}
								>
									<option value="opt-1">Opción 1</option>
									<option value="opt-2">Opción 2</option>
								</FloatingSelect>
							</div>
							<div className="flex items-center gap-3 pt-1">
								<Switch
									id="ds-switch"
									checked={switchOn}
									onCheckedChange={setSwitchOn}
								/>
								<label htmlFor="ds-switch" className="text-sm font-medium">
									Switch ({switchOn ? 'Activo' : 'Inactivo'})
								</label>
							</div>
						</DetailsBoxWrapper>
					</TabsContent>

					<TabsContent value="feedback" className="space-y-4">
						<div className="grid grid-cols-1 gap-4 md:grid-cols-3">
							<BasicStatCard
								title="KPI Card"
								value="1,284"
								desc="Indicador con BasicStatCard"
								icon={
									<Icon
										name="activity"
										aria-hidden="true"
										className="text-azul dark:text-azul-300 h-4 w-4"
									/>
								}
							/>
							<Alert variant="info">
								<Icon name="info" className="h-4 w-4" aria-hidden="true" />
								<AlertTitle>Alerta informativa</AlertTitle>
								<AlertDescription>
									Mensaje de estado con soporte claro y oscuro.
								</AlertDescription>
							</Alert>
							<Alert variant="destructive">
								<Icon name="alertTriangle" className="h-4 w-4" aria-hidden="true" />
								<AlertTitle>Alerta de error</AlertTitle>
								<AlertDescription>
									Ejemplo de advertencia crítica.
								</AlertDescription>
							</Alert>
						</div>

						<TablePageWrapper>
							<TableScrollContainer className="border-border/70 bg-card rounded-xl border shadow-xs">
								<Table className="w-full">
									<TableHeader>
										<TableRow>
											<TableHead size="large">Componente</TableHead>
											<TableHead size="medium">Estado</TableHead>
											<TableHead size="auto" stickyRight className="text-right">
												Acción
											</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										<TableRow>
											<TableCell size="large">Table + TableScrollContainer</TableCell>
											<TableCell size="medium">
												<Badge variant="success-soft" size="sm">
													Estable
												</Badge>
											</TableCell>
											<TableCell size="auto" stickyRight className="text-right">
												<Button
													type="button"
													color="blue"
													size="content"
													buttonSize="small"
													text="Abrir Modal"
													onClick={() => modalRef.current?.handleOpen()}
												/>
											</TableCell>
										</TableRow>
									</TableBody>
								</Table>
							</TableScrollContainer>
						</TablePageWrapper>
					</TabsContent>
				</Tabs>
			</DetailsWrapper>

			<Dialog ref={modalRef} ariaLabel="Modal de ejemplo del Design System" size="md">
				<ConfirmationModal
					title="Confirmación de ejemplo"
					description="Diálogo estándar del Design System con modo claro/oscuro."
					onCancel={() => modalRef.current?.handleClose()}
					onConfirm={() => modalRef.current?.handleClose()}
				/>
			</Dialog>
		</>
	)
}
