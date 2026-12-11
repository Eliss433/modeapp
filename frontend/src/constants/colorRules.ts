const neutralColors = new Set([
    'black', 'white', 'gray', 'beige', 'cream'
]);

const colorAliases: Record<string, string> = {
    schwarz: 'black',
    weiß: 'white',
    weiss: 'white',
    grau: 'gray',
    grey: 'gray',
    rot: 'red',
    blau: 'blue',
    grün: 'green',
    gruen: 'green',
    gelb: 'yellow',
    braun: 'brown',
    rosa: 'pink',
    lila: 'purple',
    violett: 'purple',
    creme: 'cream',
    golden: 'gold',
    silber: 'silver'
};

/** Vereinheitlicht deutsche und englische Farbbezeichnungen. */
export function normalizeColor(color: string | null): string {
    const normalized = color?.trim().toLowerCase() ?? '';

    return colorAliases[normalized] ?? normalized;
}

/** Prüft anhand einfacher Farbregeln, ob zwei Farben harmonieren. */
export function colorsMatch(
    first: string | null,
    second: string | null
): boolean {

    const color1 = normalizeColor(first);
    const color2 = normalizeColor(second);

    return !color1 ||
        !color2 ||
        color1 === color2 ||
        neutralColors.has(color1) ||
        neutralColors.has(color2);
}