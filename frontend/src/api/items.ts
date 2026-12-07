import type { Item } from "../types/Item";

const API_URL = "/api/items";

export async function getItemsByUser(
    userId: number
): Promise<Item[]> {

    const response = await fetch(
        `${API_URL}/user/${userId}`
    );

    if (!response.ok) {
        throw new Error("Items konnten nicht geladen werden.");
    }

    return response.json();
}
