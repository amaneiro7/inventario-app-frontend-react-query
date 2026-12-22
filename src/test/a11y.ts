import axe, { type RunOptions } from 'axe-core'
import { expect } from 'vitest'

/**
 * Ejecuta axe-core sobre un contenedor DOM y falla la prueba si detecta violaciones WCAG/ARIA.
 */
export async function expectNoA11yViolations(
	container: HTMLElement,
	options?: RunOptions
): Promise<void> {
	const results = await axe.run(container, options ?? {})
	const violations = results.violations.map(violation => ({
		id: violation.id,
		impact: violation.impact,
		description: violation.description,
		nodes: violation.nodes.map(node => node.html)
	}))
	expect(violations).toEqual([])
}
