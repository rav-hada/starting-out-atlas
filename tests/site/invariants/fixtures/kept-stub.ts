/** What a reader has typed, set by a test before a chart is drawn. */
export const useKept = <T>(name: string, start: T): [T, () => void] => [((globalThis as { kept?: Record<string, unknown> }).kept?.[name] as T) ?? start, () => {}];
export const asDigits = (_: unknown, text: string | undefined) => text;
