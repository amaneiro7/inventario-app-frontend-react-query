import { describe, expect, it, vi } from 'vitest'
import { TicketPriorityEnum } from '../domain/ticket.enums'
import type { TicketCatalogRepository } from '../domain/repository/TicketCatalogRepository'
import type { TicketRepository } from '../domain/repository/TicketRepository'
import { TicketRoutingRuleManager } from './TicketCatalogUseCases'
import { TicketAttachmentUploader, TicketCommentAdder } from './TicketCollaborationUseCases'
import { TicketCreator } from './TicketUseCases'
import {
	TicketCancelAndCloner,
	TicketCsatSubmitter,
	TicketRedirector,
	TicketResolver
} from './TicketWorkflowUseCases'

function createMockTicketRepository(): TicketRepository {
	return {
		list: vi.fn(),
		getById: vi.fn(),
		create: vi.fn(),
		update: vi.fn(),
		getDashboard: vi.fn(),
		runSlaCheck: vi.fn(),
		claim: vi.fn(),
		assign: vi.fn(),
		pause: vi.fn(),
		resume: vi.fn(),
		redirect: vi.fn(),
		cancelAndClone: vi.fn(),
		resolve: vi.fn(),
		reopen: vi.fn(),
		close: vi.fn(),
		cancel: vi.fn(),
		approve: vi.fn(),
		reject: vi.fn(),
		submitCsat: vi.fn(),
		addComment: vi.fn(),
		uploadAttachment: vi.fn(),
		downloadAttachment: vi.fn(),
		toggleChecklistItem: vi.fn(),
		getMyAssetsContext: vi.fn(),
		lookupDevices: vi.fn(),
		lookupEmployees: vi.fn(),
		lookupLocations: vi.fn()
	}
}

describe('Ticket use cases', () => {
	it('validates templateId, title and description in TicketCreator', async () => {
		const repo = createMockTicketRepository()
		vi.mocked(repo.create).mockResolvedValue({ message: 'ok', data: { id: 't-1' } as never })
		const creator = new TicketCreator(repo)

		await expect(
			creator.execute({ templateId: '', title: 'Hola', description: 'Detalle valido' })
		).rejects.toThrow(/catálogo/i)

		await creator.execute({
			templateId: ' tpl-1 ',
			title: '  Error impresora  ',
			description: '  No imprime en agencia  ',
			priority: TicketPriorityEnum.HIGH
		})

		expect(repo.create).toHaveBeenCalledWith({
			templateId: 'tpl-1',
			title: 'Error impresora',
			description: 'No imprime en agencia',
			priority: TicketPriorityEnum.HIGH
		})
	})

	it('requires reason/summary on workflow transitions and validates CSAT rating', async () => {
		const repo = createMockTicketRepository()
		vi.mocked(repo.redirect).mockResolvedValue({ message: 'ok', data: {} as never })
		vi.mocked(repo.cancelAndClone).mockResolvedValue({ message: 'ok', data: {} as never })
		vi.mocked(repo.resolve).mockResolvedValue({ message: 'ok', data: {} as never })
		vi.mocked(repo.submitCsat).mockResolvedValue({ message: 'ok', data: {} as never })

		await expect(
			new TicketRedirector(repo).execute('t-1', { templateId: 'tpl-2', reason: '  ' })
		).rejects.toThrow(/motivo/i)

		await expect(
			new TicketCancelAndCloner(repo).execute('t-1', { templateId: '', reason: 'Area erronea' })
		).rejects.toThrow(/plantilla/i)

		await expect(
			new TicketResolver(repo).execute('t-1', { resolutionSummary: '   ' })
		).rejects.toThrow(/resumen/i)

		await expect(
			new TicketCsatSubmitter(repo).execute('t-1', { rating: 0 })
		).rejects.toThrow(/entre 1 y 5/i)

		await new TicketCsatSubmitter(repo).execute('t-1', {
			rating: 5,
			comment: '  Excelente atención  '
		})
		expect(repo.submitCsat).toHaveBeenCalledWith('t-1', {
			rating: 5,
			comment: 'Excelente atención'
		})
	})

	it('validates comments and attachments in collaboration use cases', async () => {
		const repo = createMockTicketRepository()
		vi.mocked(repo.addComment).mockResolvedValue({ message: 'ok', data: {} as never })
		vi.mocked(repo.uploadAttachment).mockResolvedValue({ message: 'ok', data: {} as never })

		await expect(
			new TicketCommentAdder(repo).execute('t-1', { body: '   ' })
		).rejects.toThrow(/vacío/i)

		await new TicketCommentAdder(repo).execute('t-1', { body: '  Revisando  ', isInternal: true })
		expect(repo.addComment).toHaveBeenCalledWith('t-1', { body: 'Revisando', isInternal: true })

		const badFile = new File(['bad'], 'script.sh', { type: 'text/plain' })
		await expect(
			new TicketAttachmentUploader(repo).execute('t-1', badFile)
		).rejects.toThrow(/JPG, PNG, WebP o PDF/i)
	})

	it('validates that routing rules include at least areaId, categoryId or templateId', async () => {
		const catalogRepo = {
			createRoutingRule: vi.fn().mockResolvedValue({ message: 'ok', data: { id: 'r-1' } })
		} as unknown as TicketCatalogRepository

		const manager = new TicketRoutingRuleManager(catalogRepo)

		await expect(
			manager.create({ targetUnidadId: 'u-1' })
		).rejects.toThrow(/área, categoría o plantilla/i)

		await manager.create({ categoryId: 'cat-1', targetUnidadId: 'u-1' })
		expect(catalogRepo.createRoutingRule).toHaveBeenCalledWith({
			areaId: null,
			categoryId: 'cat-1',
			templateId: null,
			targetUnidadId: 'u-1'
		})
	})
})
