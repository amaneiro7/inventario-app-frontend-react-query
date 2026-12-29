import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { fetching } from '@/shared/api/api'
import {
	type PermissionGroupDto,
	type PermissionGroupPrimitives
} from '../../domain/dto/PermissionGroup.dto'
import { permissionGroupUrl } from '../../domain/entity/baseUrl'
import { PermissionGroupRepository } from '../../domain/repository/PermissionGroupRepository'
import { type PermissionGroupId } from '../../domain/value-object/PermissionGroupId'

function toFiniteNumber(value: unknown): number | undefined {
	if (typeof value === 'number' && Number.isFinite(value)) return value
	if (typeof value === 'string' && value.trim() !== '') {
		const parsed = Number(value)
		if (Number.isFinite(parsed)) return parsed
	}
	return undefined
}

export function normalizePermissionGroupListResponse(raw: unknown): Response<PermissionGroupDto> {
	if (Array.isArray(raw)) {
		const data = raw as PermissionGroupDto[]
		return {
			data,
			info: {
				total: data.length,
				page: 1,
				totalPage: data.length > 0 ? 1 : 0
			}
		}
	}

	const record = (raw ?? {}) as Record<string, unknown>
	const data = Array.isArray(record.data) ? (record.data as PermissionGroupDto[]) : []
	const info = (record.info ?? {}) as Record<string, unknown>
	const meta = (record.meta ?? {}) as Record<string, unknown>
	const total =
		toFiniteNumber(info.total) ??
		toFiniteNumber(meta.total) ??
		toFiniteNumber(record.total) ??
		data.length
	const page =
		toFiniteNumber(info.page) ??
		toFiniteNumber(meta.page) ??
		toFiniteNumber(record.page) ??
		1
	const totalPage =
		toFiniteNumber(info.totalPage) ??
		toFiniteNumber(info.totalPages) ??
		toFiniteNumber(meta.totalPage) ??
		toFiniteNumber(meta.totalPages) ??
		toFiniteNumber(record.totalPage) ??
		toFiniteNumber(record.totalPages) ??
		(total > 0 ? 1 : 0)

	return {
		data,
		info: { total, page, totalPage }
	}
}

export class PermissionGroupHttpRepository extends PermissionGroupRepository {
	async getById({ id }: { id: Primitives<PermissionGroupId> }): Promise<PermissionGroupDto> {
		return await fetching<PermissionGroupDto>({
			url: `${permissionGroupUrl}/${encodeURIComponent(id)}`,
			method: 'GET'
		})
	}

	async getAll(queryParams?: string): Promise<Response<PermissionGroupDto>> {
		const url = queryParams ? `${permissionGroupUrl}?${queryParams}` : permissionGroupUrl
		const raw = await fetching<unknown>({ url, method: 'GET' })
		return normalizePermissionGroupListResponse(raw)
	}

	async save({
		payload
	}: {
		payload: PermissionGroupPrimitives
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'POST',
			url: permissionGroupUrl,
			data: payload
		})
	}

	async update({
		id,
		payload
	}: {
		id: Primitives<PermissionGroupId>
		payload: PermissionGroupPrimitives
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'PATCH',
			url: `${permissionGroupUrl}/${encodeURIComponent(id)}`,
			data: payload
		})
	}

	async deleteById({ id }: { id: Primitives<PermissionGroupId> }): Promise<void> {
		return await fetching<void>({
			url: `${permissionGroupUrl}/${encodeURIComponent(id)}`,
			method: 'DELETE'
		})
	}
}
