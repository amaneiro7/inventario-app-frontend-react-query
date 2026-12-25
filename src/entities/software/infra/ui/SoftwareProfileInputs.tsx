import { memo, useMemo } from 'react'
import { useGetAllCategory } from '@/entities/category/infra/hook/useGetAllCategory'
import { useGetAllCargo } from '@/entities/employee/cargo/infra/hook/useGetAllCargo'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { SoftwareSelectField } from '@/features/software-management/ui/SoftwareSelectField'
import { Alert, AlertDescription } from '@/shared/ui/Alert'
import Button, { IconButton } from '@/shared/ui/Button'
import { Checkbox } from '@/shared/ui/Checkbox'
import { HelpTooltip } from '@/shared/ui/HelpTooltip'
import { Icon } from '@/shared/ui/icon/Icon'
import { CompactInput, CompactTextarea } from '@/shared/ui/Input/CompactField'
import { Input } from '@/shared/ui/Input/Input'
import {
	type DefaultSoftwareProfile,
	type SoftwareProfileErrors,
	type SoftwareProfileFormAction
} from '../reducers/softwareProfileFormReducer'
import { useSoftwareLicensesList, useSoftwareList } from '../useSoftwareQueries'

interface SoftwareProfileInputsProps {
	formData: DefaultSoftwareProfile
	errors?: SoftwareProfileErrors
	isLoading: boolean
	canEdit?: boolean
	handleChange: (name: SoftwareProfileFormAction['type'], value: unknown) => void
}

export const SoftwareProfileInputs = memo(
	({
		formData,
		errors,
		isLoading,
		canEdit = true,
		handleChange
	}: SoftwareProfileInputsProps) => {
		const { isCategoryAllowed } = usePermissionCheck()
		const softwareCatalog = useSoftwareList({ pageSize: 200 })
		const licensesCatalog = useSoftwareLicensesList({ pageSize: 200, status: 'ACTIVE' })
		const cargosCatalog = useGetAllCargo({ pageSize: 500 })
		const categoriesCatalog = useGetAllCategory({ pageSize: 500 })

		const softwareOptions = useMemo(
			() =>
				(softwareCatalog.data?.data ?? []).map(sw => ({
					value: sw.id,
					label: `${sw.name} (${sw.publisher})`
				})),
			[softwareCatalog.data?.data]
		)

		const licensesBySoftware = useMemo(() => {
			const map = new Map<string, Array<{ value: string; label: string }>>()
			for (const lic of licensesCatalog.data?.data ?? []) {
				const list = map.get(lic.softwareId) ?? []
				list.push({
					value: lic.id,
					label: lic.contractCode || lic.id
				})
				map.set(lic.softwareId, list)
			}
			return map
		}, [licensesCatalog.data?.data])

		const cargosList = useMemo(() => cargosCatalog.data?.data ?? [], [cargosCatalog.data?.data])
		const categoriesList = useMemo(
			() =>
				(categoriesCatalog.data?.data ?? []).filter(category =>
					isCategoryAllowed(category.id)
				),
			[categoriesCatalog.data?.data, isCategoryAllowed]
		)

		return (
			<div className="flex w-full flex-col gap-5">
				<div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
					<div className="flex items-start gap-2">
						<Input
							id="software-profile-name"
							name="name"
							label="Nombre del perfil estándar"
							value={formData.name}
							isLoading={isLoading}
							readOnly={!canEdit}
							required
							error={Boolean(errors?.name)}
							errorMessage={errors?.name}
							onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
								handleChange('name', event.target.value)
							}
						/>
						<HelpTooltip text="Identifica el paquete estándar (ej. Estándar Base Corporativo o Cajero Agencia)." />
					</div>

					<div className="flex flex-wrap items-center gap-5 pt-2">
						<Checkbox
							text="Estándar base (aplica a todo equipo)"
							name="isBaseDefault"
							value={formData.isBaseDefault}
							disabled={!canEdit}
							onChange={event => handleChange('isBaseDefault', event.target.checked)}
						/>
						<Checkbox
							text="Perfil activo"
							name="isActive"
							value={formData.isActive}
							disabled={!canEdit}
							onChange={event => handleChange('isActive', event.target.checked)}
						/>
					</div>
				</div>

				<CompactTextarea
					id="software-profile-description"
					label="Descripción"
					rows={2}
					readOnly={!canEdit}
					placeholder="Describe cuándo aplica este paquete estándar y qué cubre..."
					value={formData.description}
					onChange={value => handleChange('description', value)}
				/>

				<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
					<fieldset className="border-border/70 space-y-2 rounded-lg border p-3">
						<legend className="text-foreground px-1 text-xs font-semibold">
							Cargos asociados ({formData.cargoIds.length})
						</legend>
						<p className="text-muted-foreground text-[11px]">
							Si no seleccionas cargos y no es estándar base, el perfil solo se
							aplicará por categoría o de forma manual.
						</p>
						<div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto pt-1">
							{cargosList.map(cargo => {
								const selected = formData.cargoIds.includes(cargo.id)
								return (
									<button
										key={cargo.id}
										type="button"
										disabled={!canEdit}
										aria-pressed={selected}
										onClick={() => handleChange('toggleCargo', cargo.id)}
										className={
											selected
												? 'border-azul bg-azul rounded-full border px-2.5 py-1 text-[11px] font-medium text-white disabled:opacity-60'
												: 'border-border bg-muted/40 text-foreground hover:bg-muted rounded-full border px-2.5 py-1 text-[11px] disabled:opacity-60'
										}
									>
										{cargo.name}
									</button>
								)
							})}
						</div>
					</fieldset>

					<fieldset className="border-border/70 space-y-2 rounded-lg border p-3">
						<legend className="text-foreground px-1 text-xs font-semibold">
							Categorías de equipo ({formData.categoryIds.length})
						</legend>
						<p className="text-muted-foreground text-[11px]">
							Limita a qué tipos de hardware aplica automáticamente este paquete.
						</p>
						<div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto pt-1">
							{categoriesList.map(category => {
								const selected = formData.categoryIds.includes(category.id)
								return (
									<button
										key={category.id}
										type="button"
										disabled={!canEdit}
										aria-pressed={selected}
										onClick={() => handleChange('toggleCategory', category.id)}
										className={
											selected
												? 'border-azul bg-azul rounded-full border px-2.5 py-1 text-[11px] font-medium text-white disabled:opacity-60'
												: 'border-border bg-muted/40 text-foreground hover:bg-muted rounded-full border px-2.5 py-1 text-[11px] disabled:opacity-60'
										}
									>
										{category.name}
									</button>
								)
							})}
						</div>
					</fieldset>
				</div>

				<fieldset className="border-border/70 space-y-3 rounded-lg border p-4">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<div>
							<p className="text-foreground text-sm font-semibold">
								Programas incluidos en el paquete ({formData.items.length})
							</p>
							<p className="text-muted-foreground text-xs">
								Define qué aplicaciones se instalan y si tienen una licencia por
								defecto asignada.
							</p>
						</div>
						{canEdit && (
							<Button
								type="button"
								color="blanco"
								size="content"
								buttonSize="small"
								text="Agregar programa"
								icon={
									<Icon
										name="plusCircle"
										aria-hidden="true"
										className="h-3.5 w-3.5"
									/>
								}
								onClick={() => handleChange('addItem', undefined)}
							/>
						)}
					</div>

					{errors?.items && (
						<Alert variant="destructive">
							<Icon name="alertCircle" aria-hidden="true" className="h-4 w-4" />
							<AlertDescription>{errors.items}</AlertDescription>
						</Alert>
					)}

					<div className="space-y-3">
						{formData.items.map((item, index) => {
							const itemLicenses = item.softwareId
								? (licensesBySoftware.get(item.softwareId) ?? [])
								: []
							return (
								<div
									key={`profile-item-${index}`}
									className="border-border/60 bg-muted/20 space-y-2 rounded-lg border p-3"
								>
									<div className="grid grid-cols-1 items-center gap-3 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1.1fr)_auto_auto]">
										<SoftwareSelectField
											id={`profile-item-sw-${index}`}
											label="Programa"
											value={item.softwareId}
											disabled={!canEdit}
											options={softwareOptions}
											placeholder="Selecciona software..."
											onValueChange={nextSw =>
												handleChange('updateItem', {
													index,
													patch: {
														softwareId: nextSw,
														defaultLicenseId: ''
													}
												})
											}
										/>

										<SoftwareSelectField
											id={`profile-item-lic-${index}`}
											label="Licencia por defecto"
											value={item.defaultLicenseId}
											allLabel="Sin licencia fija"
											disabled={
												!canEdit ||
												!item.softwareId ||
												itemLicenses.length === 0
											}
											options={itemLicenses}
											onValueChange={nextLic =>
												handleChange('updateItem', {
													index,
													patch: { defaultLicenseId: nextLic }
												})
											}
										/>

										<Checkbox
											text="Obligatorio"
											name={`item-required-${index}`}
											value={item.isRequired}
											disabled={!canEdit}
											onChange={event =>
												handleChange('updateItem', {
													index,
													patch: { isRequired: event.target.checked }
												})
											}
										/>

										{canEdit && (
											<IconButton
												label={`Quitar programa ${index + 1}`}
												size="sm"
												color="ghost"
												disabled={formData.items.length === 1}
												onClick={() => handleChange('removeItem', index)}
												className="text-rojo hover:bg-rojo/10 border-transparent"
												icon={<Icon name="trash" className="h-4 w-4" />}
											/>
										)}
									</div>

									<CompactInput
										id={`profile-item-notes-${index}`}
										label="Notas de instalación (opcional)"
										readOnly={!canEdit}
										placeholder="Ej. Instalar versión LTS, activar extensión corporativa..."
										value={item.notes}
										onChange={nextNotes =>
											handleChange('updateItem', {
												index,
												patch: { notes: nextNotes }
											})
										}
									/>
								</div>
							)
						})}
					</div>
				</fieldset>
			</div>
		)
	}
)

SoftwareProfileInputs.displayName = 'SoftwareProfileInputs'
