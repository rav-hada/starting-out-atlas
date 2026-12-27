/** "Your country", set by a test before a chart is drawn. */
export const useCountry = () => (globalThis as { mine?: string }).mine ?? "DEU";
export const setCountry = () => {};
