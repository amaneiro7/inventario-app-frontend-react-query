import {
	filterAvailableTourSteps,
	markWelcomeTourSeen,
	TOUR_DEFINITIONS,
	type TourId
} from '../model/tourRegistry'

export interface StartOnboardingTourOptions {
	userId?: string | null
}

/**
 * Carga de forma diferida `driver.js` y sus estilos, y ejecuta el tour indicado
 * omitiendo automáticamente los pasos cuyo elemento no esté visible en pantalla.
 */
export async function startOnboardingTour(
	tourId: TourId,
	options?: StartOnboardingTourOptions
): Promise<boolean> {
	const definition = TOUR_DEFINITIONS[tourId]
	const steps = filterAvailableTourSteps(definition.steps)

	if (steps.length === 0) {
		return false
	}

	const [{ driver }] = await Promise.all([
		import('driver.js'),
		import('driver.js/dist/driver.css'),
		import('../ui/onboardingTour.css')
	])

	const driverInstance = driver({
		showProgress: true,
		allowClose: true,
		smoothScroll: true,
		popoverClass: 'inventory-driver-popover',
		nextBtnText: 'Siguiente',
		prevBtnText: 'Anterior',
		doneBtnText: 'Finalizar',
		progressText: '{{current}} de {{total}}',
		steps,
		onDestroyed: () => {
			if (tourId === 'welcome') {
				markWelcomeTourSeen(options?.userId)
			}
		}
	})

	driverInstance.drive()
	return true
}
