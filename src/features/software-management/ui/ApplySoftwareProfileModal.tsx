import { useRef, useState } from 'react'
import { DeviceCombobox } from '@/entities/devices/devices/infra/ui/DeviceComboBox'
import { type SoftwareProfileDto } from '@/entities/software/domain/softwareProfile.types'
import { useApplySoftwareProfileMutation } from '@/entities/software/infra/useSoftwareQueries'
import { Checkbox } from '@/shared/ui/Checkbox'
import { type ModalRef } from '@/shared/ui/Modal/Modal'
import { SoftwareModalFrame } from './SoftwareModalFrame'

interface ApplySoftwareProfileModalProps {
	profile: SoftwareProfileDto
	onClose: () => void
}

export function ApplySoftwareProfileModal({ profile, onClose }: ApplySoftwareProfileModalProps) {
	const applyDialogRef = useRef<ModalRef>(null)
	const [applyDeviceId, setApplyDeviceId] = useState('')
	const [applyOnlyRequired, setApplyOnlyRequired] = useState(false)
	const [applyError, setApplyError] = useState<string | null>(null)
	const applyMutation = useApplySoftwareProfileMutation()

	const handleApplySubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (!applyDeviceId) {
			setApplyError('Selecciona un equipo destino para aplicar el perfil.')
			return
		}
		setApplyError(null)
		try {
			await applyMutation.mutateAsync({
				deviceId: applyDeviceId,
				payload: {
					profileIds: [profile.id],
					onlyRequired: applyOnlyRequired
				}
			})
			onClose()
		} catch (err) {
			setApplyError(
				err instanceof Error ? err.message : 'No se pudo aplicar el perfil al equipo.'
			)
		}
	}

	return (
		<SoftwareModalFrame
			dialogRef={applyDialogRef}
			open
			onOpenChange={open => {
				if (!open) onClose()
			}}
			size="md"
			title="Aplicar perfil estándar a equipo"
			subtitle={`Perfil: ${profile.name} (${profile.items.length} ${profile.items.length === 1 ? 'programa' : 'programas'})`}
			formError={applyError}
			isSubmitting={applyMutation.isPending}
			submitText="Aplicar al equipo"
			onSubmit={handleApplySubmit}
			onClose={onClose}
		>
			<DeviceCombobox
				name="applyDeviceId"
				label="Equipo destino *"
				value={applyDeviceId}
				handleChange={(_name, val) => setApplyDeviceId(String(val ?? ''))}
			/>

			<Checkbox
				text="Aplicar solo programas obligatorios"
				name="applyOnlyRequired"
				value={applyOnlyRequired}
				onChange={event => setApplyOnlyRequired(event.target.checked)}
			/>

			<p className="text-muted-foreground text-xs">
				Solo se crearán las asignaciones que el equipo no tenga registradas actualmente,
				respetando la licencia por defecto definida en el perfil.
			</p>
		</SoftwareModalFrame>
	)
}
