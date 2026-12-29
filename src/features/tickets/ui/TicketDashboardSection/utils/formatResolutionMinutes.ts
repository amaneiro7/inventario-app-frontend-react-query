/**
 * Formatea una duración de resolución expresada en minutos a una cadena legible (min, h o d).
 */
export const formatResolutionMinutes = (minutes: number | null): string => {
	if (minutes === null || minutes === undefined || Number.isNaN(minutes)) return '—'
	if (minutes < 60) return `${Math.round(minutes)} min`
	if (minutes < 1440) return `${(minutes / 60).toFixed(1)} h`
	return `${(minutes / 1440).toFixed(1)} d`
}
