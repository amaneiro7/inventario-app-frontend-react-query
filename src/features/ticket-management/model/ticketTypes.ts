export interface SharePointNamedEntity {
	Id: number
	Title: string
	LoginName?: string
	Email?: string
}

export interface SharePointTicketRaw {
	Id?: number
	ID?: number
	Title?: string | null
	UsuarioId?: number | null
	TipoDeCaso?: string | null
	Tipo_x0020_de_x0020_CasoId?: string | number | null
	Prioridad?: string | null
	Status?: string | null
	Fecha?: string | Date | null
	Fecha_x0020_Limite?: string | Date | null
	FechaCulminacion?: string | Date | null
	descripcion?: string | null
	Comentarios?: string | null
	Observaciones?: string | null
	AsignadoId?: number | null
	EjecutadoId?: number | null
	GroupsDepId?: number | null
	Telefono?: string | null
	Nombre?: string | null
	Zona?: string | null
	Correo?: string | null
	ParentCod?: number | string | null
	Modified?: string | Date | null
	Created?: string | Date | null
}

export interface TicketRecord {
	id: number
	title: string
	requesterName: string
	requesterPhone: string
	requesterEmail: string
	locationZone: string
	createdById: number | null
	createdByName: string
	assignedToId: number | null
	assignedToName: string
	executedById: number | null
	executedByName: string
	groupId: number | null
	groupName: string
	caseTypeLabel: string
	priority: string
	status: string
	isClosed: boolean
	isOverdue: boolean
	createdAt: string | null
	dueAt: string | null
	completedAt: string | null
	description: string
	comments: string
	observations: string
	parentCode: number | null
}

export interface TicketSummary {
	total: number
	open: number
	closed: number
	overdue: number
	highPriority: number
}

export interface TicketFiltersState {
	search: string
	status: string
	priority: string
	groupName: string
	onlyOverdue: boolean
}
