import { CategoryOptions } from '@/entities/category/domain/entity/CategoryOptions'
import { MainCategoryOptions } from '@/entities/mainCategory/domain/entity/MainCategoryOptions'

const MAIN_CATEGORY_TO_CATEGORY_IDS: Record<string, readonly string[]> = {
	[MainCategoryOptions.COMPUTER]: [
		CategoryOptions.COMPUTER,
		CategoryOptions.SERVER,
		CategoryOptions.LAPTOP,
		CategoryOptions.ALLINONE,
		CategoryOptions.IPAD
	],
	[MainCategoryOptions.SCREENS]: [CategoryOptions.MONITOR, CategoryOptions.TELEVISORES],
	[MainCategoryOptions.FINANTIALPRINTER]: [CategoryOptions.FINANTIALPRINTER],
	[MainCategoryOptions.POWER]: [CategoryOptions.UPS],
	[MainCategoryOptions.NETWORK]: [
		CategoryOptions.SWITCHES,
		CategoryOptions.ROUTERS,
		CategoryOptions.ACCESSPOINTS,
		CategoryOptions.TELEFONOSVOIP
	],
	[MainCategoryOptions.PRINTERS]: [
		CategoryOptions.LASERPRINTER,
		CategoryOptions.INKPRINTER,
		CategoryOptions.MFP
	],
	[MainCategoryOptions.PARTS]: [
		CategoryOptions.HARDDRIVE,
		CategoryOptions.KEYBOARD,
		CategoryOptions.MOUSE,
		CategoryOptions.BAM,
		CategoryOptions.PHONE,
		CategoryOptions.SCANNER,
		CategoryOptions.ANTENAS,
		CategoryOptions.CABLEUSB,
		CategoryOptions.CAMARAS,
		CategoryOptions.WEBCAM,
		CategoryOptions.CORNETAS,
		CategoryOptions.DOCKING,
		CategoryOptions.LAPIZOPTICO,
		CategoryOptions.CONVERTIDORVGAHDMI,
		CategoryOptions.MIC
	]
}

const DEVICE_LIST_PATH_TO_MAIN_CATEGORY: Record<string, MainCategoryOptions> = {
	'/list/computer': MainCategoryOptions.COMPUTER,
	'/list/monitor': MainCategoryOptions.SCREENS,
	'/list/printer': MainCategoryOptions.PRINTERS,
	'/list/finantialprinter': MainCategoryOptions.FINANTIALPRINTER,
	'/list/parts': MainCategoryOptions.PARTS,
	'/list/power': MainCategoryOptions.POWER,
	'/list/network': MainCategoryOptions.NETWORK
}

/**
 * Verifica si una categoría específica está permitida según el alcance ABAC `allowedCategoryIds`.
 * Cuando `allowedCategoryIds` es `null` o `undefined`, el acceso es irrestricto.
 */
export const isCategoryAllowed = (
	categoryId: string,
	allowedCategoryIds?: readonly string[] | null
): boolean => {
	if (!allowedCategoryIds) {
		return true
	}
	return allowedCategoryIds.includes(categoryId)
}

/**
 * Verifica si una categoría principal tiene al menos una categoría permitida dentro de `allowedCategoryIds`.
 */
export const isMainCategoryAllowed = (
	mainCategoryId: string,
	allowedCategoryIds?: readonly string[] | null
): boolean => {
	if (!allowedCategoryIds) {
		return true
	}
	const mapped = MAIN_CATEGORY_TO_CATEGORY_IDS[mainCategoryId]
	if (!mapped) {
		return true
	}
	return mapped.some(categoryId => allowedCategoryIds.includes(categoryId))
}

/**
 * Verifica si una ruta de listado de dispositivos está permitida para el usuario según `allowedCategoryIds`.
 */
export const isDeviceListRouteAllowed = (
	path: string,
	allowedCategoryIds?: readonly string[] | null
): boolean => {
	if (!allowedCategoryIds) {
		return true
	}
	const cleanPath = path.split('?')[0] || '/'
	const mainCategoryId = DEVICE_LIST_PATH_TO_MAIN_CATEGORY[cleanPath]
	if (!mainCategoryId) {
		return true
	}
	return isMainCategoryAllowed(mainCategoryId, allowedCategoryIds)
}

export const filterAllowedCategories = <T extends { id: string }>(
	categories: readonly T[],
	allowedCategoryIds?: readonly string[] | null
): T[] => {
	if (!allowedCategoryIds) {
		return [...categories]
	}
	return categories.filter(category => isCategoryAllowed(category.id, allowedCategoryIds))
}

export const filterAllowedMainCategories = <T extends { id: string }>(
	mainCategories: readonly T[],
	allowedCategoryIds?: readonly string[] | null
): T[] => {
	if (!allowedCategoryIds) {
		return [...mainCategories]
	}
	return mainCategories.filter(mainCategory =>
		isMainCategoryAllowed(mainCategory.id, allowedCategoryIds)
	)
}
