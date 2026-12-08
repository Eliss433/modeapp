
import type { Item } from "../types/Item";

interface ItemCardProps {
    item: Item;
    onEdit: (item: Item) => void;
    onDelete: (id: number) => void;
}

function ItemCard({ item, onEdit, onDelete }: ItemCardProps) {

    return (
        <article className="item-card">

            <div className="item-card-image">
                <span>Kein Bild vorhanden</span>
            </div>

            <div className="item-card-content">

                <h3>{item.name}</h3>

                <p>
                    {item.category}
                    {item.subCategory && ` · ${item.subCategory}`}
                </p>

                <div className="item-details">
                    <span>Farbe: {item.color ?? "Keine Angabe"}</span>

                    <span>
                        Preis: {item.price != null
                            ? `${item.price.toFixed(2)} €`
                            : "Keine Angabe"}
                    </span>
                </div>

                <p className="item-description">
                    {item.description ?? "Keine Beschreibung"}
                </p>

                <span className={item.borrowed ? "borrowed" : "available"}>
                    {item.borrowed ? "Verliehen" : "Verfügbar"}
                </span>

                <div className="item-actions">

                    <button onClick={() => onEdit(item)}>
                        Bearbeiten
                    </button>

                    <button
                        className="delete-button"
                        onClick={() => onDelete(item.id)}
                    >
                        Löschen
                    </button>

                </div>

            </div>

        </article>
    );
}

export default ItemCard;
