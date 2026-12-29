import { memo } from 'react'
import type {
	KnownErrorDto,
	ManualDto
} from '@/entities/knowledgeBase/domain/knowledgeBase.types'
import type { TicketTemplateFormAction } from '@/entities/ticket/infra/reducers/ticketTemplateFormReducer'

interface TemplateKnowledgeSuggestionsSectionProps {
	canReadManuals: boolean
	canReadKnownErrors: boolean
	manuals: ManualDto[]
	knownErrors: KnownErrorDto[]
	suggestedManualIds: string[]
	suggestedKnownErrorIds: string[]
	dispatch: React.Dispatch<TicketTemplateFormAction>
}

/**
 * Selector de manuales y errores conocidos sugeridos al usuario al usar la plantilla.
 */
export const TemplateKnowledgeSuggestionsSection = memo(
	({
		canReadManuals,
		canReadKnownErrors,
		manuals,
		knownErrors,
		suggestedManualIds,
		suggestedKnownErrorIds,
		dispatch
	}: TemplateKnowledgeSuggestionsSectionProps) => {
		if (!canReadManuals && !canReadKnownErrors) return null

		return (
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				{canReadManuals && (
					<div className="border-border space-y-2 rounded-lg border p-3">
						<p className="font-semibold">Manuales sugeridos</p>
						<div className="max-h-32 space-y-1.5 overflow-y-auto">
							{manuals.map(m => (
								<label key={m.id} className="flex cursor-pointer items-center gap-2">
									<input
										type="checkbox"
										checked={suggestedManualIds.includes(m.id)}
										onChange={() =>
											dispatch({
												type: 'toggleManual',
												payload: m.id
											})
										}
										className="accent-azul h-3.5 w-3.5 rounded"
									/>
									<span className="truncate">{m.title}</span>
								</label>
							))}
						</div>
					</div>
				)}
				{canReadKnownErrors && (
					<div className="border-border space-y-2 rounded-lg border p-3">
						<p className="font-semibold">Errores conocidos sugeridos</p>
						<div className="max-h-32 space-y-1.5 overflow-y-auto">
							{knownErrors.map(ke => (
								<label
									key={ke.id}
									className="flex cursor-pointer items-center gap-2"
								>
									<input
										type="checkbox"
										checked={suggestedKnownErrorIds.includes(ke.id)}
										onChange={() =>
											dispatch({
												type: 'toggleKnownError',
												payload: ke.id
											})
										}
										className="accent-azul h-3.5 w-3.5 rounded"
									/>
									<span className="truncate">
										[{ke.code}] {ke.title}
									</span>
								</label>
							))}
						</div>
					</div>
				)}
			</div>
		)
	}
)

TemplateKnowledgeSuggestionsSection.displayName = 'TemplateKnowledgeSuggestionsSection'
