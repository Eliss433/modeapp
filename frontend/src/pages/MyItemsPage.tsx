
import { useEffect, useState } from "react";

import type { Item } from "../types/Item";
import { getItemsByUser } from "../api/items";
import ItemCard from "../components/ItemCard";

interface MyItemsPageProps {
    userId: number;
}

function MyItemsPage({ userId }: MyItemsPageProps) {

    const [items, setItems] = useState<Item[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {

        async function loadItems() {
            try {
                setLoading(true);
                setError(null);

                const data = await getItemsByUser(userId);

                setItems(data);

            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Ein unbekannter Fehler ist aufgetreten."
                );
            } finally {
                setLoading(false);
            }
        }

        loadItems();

    }, [userId]);

    if (loading) {
        return <p>Dein Kleiderschrank wird geladen ...</p>;
    }

    if (error) {
        return <p className="error-message">{error}</p>;
    }

    return (

        <main className="my-items-page">
            <header className="page-header">
                <div>
                    <h1>Mein Kleiderschrank</h1>
                    <p>
                        Hier findest du alle deine Kleidungsstücke.
                    </p>
                </div>
                <span className="item-count">
                    {items.length} Items
                </span>
            </header>
            {items.length === 0 ? (
                <div className="empty-state">
                    <h2>Dein Kleiderschrank ist noch leer.</h2>
                    <p>Füge dein erstes Kleidungsstück hinzu!</p>
                </div>

            ) : (
                <section className="item-grid">
                    {items.map(item => (
                        <ItemCard
                            key={item.id}
                            item={item}
                        />
                    ))}

                </section>
            )}

        </main>
    );
}

export default MyItemsPage;
