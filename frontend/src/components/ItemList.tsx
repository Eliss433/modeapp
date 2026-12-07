
import { useEffect, useState } from "react";
import type { Item } from "../types/Item";

function ItemList() {

    const [items, setItems] = useState<Item[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // vorläufig feste User-ID
    const userId = 1;

    useEffect(() => {

        fetch(`/api/items/user/${userId}`)
            .then(response => {
                if (!response.ok) {
                    throw new Error("Items konnten nicht geladen werden.");
                }

                return response.json();
            })
            .then(data => {
                setItems(data);
            })
            .catch(error => {
                console.error(error);
                setError(error.message);
            })
            .finally(() => {
                setLoading(false);
            });

    }, []);

    if (loading) {
        return <p>Items werden geladen ...</p>;
    }

    if (error) {
        return <p>Fehler: {error}</p>;
    }

    if (items.length === 0) {
        return <p>Du hast noch keine Items gespeichert.</p>;
    }

    return (
        <div>
            <h1>Mein Kleiderschrank</h1>

            <p>{items.length} Kleidungsstücke</p>

            <div className="item-list">

                {items.map(item => (
                    <div className="item-card" key={item.id}>

                        <h2>{item.name}</h2>

                        <p>Farbe: {item.color}</p>

                        <p>Preis: {item.price} €</p>

                        <p>Kategorie: {item.category}</p>

                        <p>{item.description}</p>

                    </div>
                ))}

            </div>
        </div>
    );
}

export default ItemList;
