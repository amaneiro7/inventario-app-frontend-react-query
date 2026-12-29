import { memo } from 'react'
import { X } from 'lucide-react'
import type {
	TicketAreaDto,
	TicketTemplateDto
} from '@/entities/ticket/domain/ticketCatalog.types'
import Button from '@/shared/ui/Button'
import { HelpTooltip } from '@/shared/ui/HelpTooltip'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { Textarea } from '@/shared/ui/Input/Textarea'
import { Dialog } from '@/shared/ui/Modal/Modal'
import { useTicketTemplateForm } from './model/useTicketTemplateForm'
import { TemplateBehaviorToggles } from './ui/TemplateBehaviorToggles'
import { TemplateDynamicFieldsEditor } from './ui/TemplateDynamicFieldsEditor'
import { TemplateGeneralFields } from './ui/TemplateGeneralFields'
import { TemplateKnowledgeSuggestionsSection } from './ui/TemplateKnowledgeSuggestionsSection'

interface TicketTemplateFormModalProps {
	open: boolean
	template: TicketTemplateDto | null
	defaultCategoryId?: string
	areas: TicketAreaDto[]
	onClose: () => void
}

const TemplateFormBody = memo(
	({
		template,
		defaultCategoryId,
		areas,
		onClose
	}: Omit<TicketTemplateFormModalProps, 'open'>) => {
		const {
			state,
			dispatch,
			setField,
			handleSubmit,
			isSaving,
			canReadUnidades,
			canReadUsers,
			canReadManuals,
			canReadKnownErrors,
			manuals,
			knownErrors
		} = useTicketTemplateForm({ template, defaultCategoryId, areas, onClose })

		return (
			<div className="bg-card text-foreground flex max-h-[88vh] flex-col">
				<div className="border-border flex items-center justify-between gap-3 border-b px-6 py-4">
					<h2 className="text-lg font-semibold">
						{template ? `Editar plantilla: ${template.name}` : 'Nueva plantilla'}
					</h2>
					<button
						type="button"
						onClick={onClose}
						aria-label="Cerrar formulario de plantilla"
						className="text-muted-foreground hover:bg-muted rounded-md p-1.5"
					>
						<X className="h-4 w-4" aria-hidden="true" />
					</button>
				</div>

				<form onSubmit={handleSubmit} className="space-y-5 overflow-y-auto p-6 text-xs">
					<TemplateGeneralFields
						state={state}
						areas={areas}
						canReadUnidades={canReadUnidades}
						setField={setField}
					/>

					<TemplateBehaviorToggles
						state={state}
						canReadUnidades={canReadUnidades}
						canReadUsers={canReadUsers}
						setField={setField}
					/>

					<div className="flex items-start gap-2">
						<Textarea
							id="tpl-checklist"
							name="checklistText"
							label="Checklist operativa por defecto (una tarea por línea)"
							rows={3}
							value={state.checklistText}
							placeholder={
								'Verificar identidad del solicitante\nValidar permisos en AD'
							}
							onChange={e => setField('checklistText', e.target.value)}
						/>
						<HelpTooltip text="Cada línea se creará automáticamente como una tarea verificable dentro de los tickets de esta plantilla." />
					</div>

					<TemplateDynamicFieldsEditor fields={state.fields} dispatch={dispatch} />

					<TemplateKnowledgeSuggestionsSection
						canReadManuals={canReadManuals}
						canReadKnownErrors={canReadKnownErrors}
						manuals={manuals}
						knownErrors={knownErrors}
						suggestedManualIds={state.suggestedManualIds}
						suggestedKnownErrorIds={state.suggestedKnownErrorIds}
						dispatch={dispatch}
					/>

					{state.localError && (
						<p role="alert" className="text-destructive font-medium">
							{state.localError}
						</p>
					)}

					<div className="border-border flex justify-end gap-2.5 border-t pt-4">
						<Button
							type="button"
							color="gray"
							size="content"
							buttonSize="medium"
							text="Cancelar"
							onClick={onClose}
						/>
						<Button
							type="submit"
							color="blue"
							size="content"
							buttonSize="medium"
							text={isSaving ? 'Guardando...' : 'Guardar plantilla'}
							disabled={isSaving}
							icon={isSaving ? <CircleSpinningIcon width={16} /> : undefined}
						/>
					</div>
				</form>
			</div>
		)
	}
)

TemplateFormBody.displayName = 'TemplateFormBody'

export const TicketTemplateFormModal = memo(
	({ open, template, defaultCategoryId, areas, onClose }: TicketTemplateFormModalProps) => {
		return (
			<Dialog
				open={open}
				onOpenChange={nextOpen => {
					if (!nextOpen) onClose()
				}}
				ariaLabel={template ? 'Editar plantilla de ticket' : 'Nueva plantilla de ticket'}
				size="xl"
			>
				{open && (
					<TemplateFormBody
						key={template?.id ?? `new-${defaultCategoryId ?? ''}`}
						template={template}
						defaultCategoryId={defaultCategoryId}
						areas={areas}
						onClose={onClose}
					/>
				)}
			</Dialog>
		)
	}
)

TicketTemplateFormModal.displayName = 'TicketTemplateFormModal'
