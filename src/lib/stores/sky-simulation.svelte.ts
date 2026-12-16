/**
 * The time the sky over the hills shows instead of the real one, set from the sky simulator.
 * `now` is null while the sky follows the visitor's clock.
 */
export const skySimulation = $state<{ now: Date | null }>({ now: null });
