import { memo } from 'react'
import { History } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import Button from '@/shared/ui/Button'

interface FormDraftBannerProps {
	hasDraft?: boolean
	draftSavedAt?: string | null
	onRestoreDraft?: () => void
	onDiscardDraft?: () => void
}

const formatDraftTimestamp = (isoDate?: string | null): string => {
	if (!isoDate) return ''
	const parsed = new Date(isoDate)
	if (Number.isNaN(parsed.getTime())) return ''
	return parsed.toLocaleString(undefined, {
		dateStyle: 'short',
		timeStyle: 'short'
	})
}

/**
 * Aviso contextual en formularios cuando existe un borrador local sin guardar en servidor.
 */
export const FormDraftBanner = memo(
	({ hasDraft, draftSavedAt, onRestoreDraft, onDiscardDraft }: FormDraftBannerProps) => {
		if (!hasDraft || !onRestoreDraft || !onDiscardDraft) {
			return null
		}

		const formattedTime = formatDraftTimestamp(draftSavedAt)

		return (
			<Alert variant="info">
				<History className="h-4 w-4" aria-hidden="true" />
				<AlertTitle>Borrador local disponible</AlertTitle>
				<AlertDescription className="flex flex-wrap items-center justify-between gap-3">
					<span>
						Tienes cambios sin guardar recuperados de tu última sesión
						{formattedTime ? ` (${formattedTime})` : ''}.
					</span>
					<div className="flex flex-wrap items-center gap-2">
						<Button
							type="button"
							color="blue"
							size="content"
							buttonSize="small"
							text="Restaurar borrador"
							onClick={onRestoreDraft}
						/>
						<Button
							type="button"
							color="blanco"
							size="content"
							buttonSize="small"
							text="Descartar"
							onClick={onDiscardDraft}
						/>
					</div>
				</AlertDescription>
			</Alert>
		)
	}
)

FormDraftBanner.displayName = 'FormDraftBanner'
