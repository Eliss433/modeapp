/**
 *
 * Combination[]	Array mit gespeicherten Outfits
 * setCombinations()	Speichert die erhaltenen Outfits im State
 * useEffect()	Führt beim Öffnen der Unterseite den Datenabruf aus
 * map()	Erstellt für jedes gespeicherte Outfit eine Karte
 * find()	Findet das Kleidungsstück anhand seiner ID
 *
 */
import { useEffect, useState } from 'react';

interface Combination {
    id: number;
    name: string;
    itemIds: number[];
}

interface Item {
    id: number;
    name: string;
    color: string | null;
}
export default function SavedCombinations() {

    const ownerId = 1;

    const [combinations, setCombinations] = useState<Combination[]>([]);
    const [items, setItems] = useState<Item[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deleting, setDeleting] = useState(false);
    const [editing, setEditing] = useState(false);

    /** Lädt gespeicherte Kombinationen und Kleidungsstücke. */
    useEffect(() => {

        async function loadCombinations() {

            try {
                const response = await fetch(
                    `/api/combinations/user/${ownerId}`
                );

                const itemsResponse = await fetch(
                    `/api/items/user/${ownerId}`
                );

                if (!response.ok || !itemsResponse.ok) {
                    throw new Error('API-Anfrage fehlgeschlagen');
                }

                setCombinations(await response.json());
                setItems(await itemsResponse.json());

            } catch {
                setError('Kombinationen konnten nicht geladen werden.');
            } finally {
                setLoading(false);
            }
        }

        loadCombinations();

    }, []

    );
    /** Löscht eine gespeicherte Kombination. */
    async function deleteCombination(id: number) {

        if (!window.confirm('Möchtest du dieses Outfit wirklich löschen?')) {
            return;
        }

        setDeleting(true);

        try {
            const response = await fetch(
                `/api/combinations/${id}?ownerId=${ownerId}`,
                {
                    method: 'DELETE'
                }
            );

            if (!response.ok) {
                throw new Error('Löschen fehlgeschlagen');
            }

            setCombinations(previous =>
                previous.filter(combination => combination.id !== id)
            );

        } catch {
            window.alert('Das Outfit konnte nicht gelöscht werden.');
        } finally {
            setDeleting(false);
        }
    }
    /** Ändert den Namen einer gespeicherten Kombination. */
    async function editCombination(id: number) {

        setEditing(true);

        try {
            const response = await fetch(`/api/combinations/${id}`);

            if (!response.ok) {
                throw new Error('Laden fehlgeschlagen');
            }

            const combination = await response.json();

            const name = window.prompt(
                'Neuer Outfit-Name:',
                combination.name
            );

            if (name === null || !name.trim()) {
                return;
            }

            const updateResponse = await fetch(
                `/api/combinations/${id}?ownerId=${ownerId}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        name: name.trim(),
                        description: combination.description,
                        season: combination.season,
                        occasion: combination.occasion,
                        itemIds: combination.itemIds
                    })
                }
            );

            if (!updateResponse.ok) {
                throw new Error('Bearbeiten fehlgeschlagen');
            }

            const updated = await updateResponse.json();

            setCombinations(previous =>
                previous.map(combination =>
                    combination.id === id ? updated : combination
                )
            );

        } catch {
            window.alert('Das Outfit konnte nicht bearbeitet werden.');
        } finally {
            setEditing(false);
        }
    }

    return (
        <main style={{ padding: '32px' }}>

            <h1>Meine Kombinationen</h1>

            {loading && <p>Wird geladen...</p>}

            {error && <p>{error}</p>}

            {!loading && !error && combinations.length === 0 && (
                <p>Du hast noch keine Outfits gespeichert.</p>
            )}

            <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '20px'
            }}>

                {combinations.map(combination => (

                    <article
                        key={combination.id}
                        style={{
                            border: '1px solid #ccc',
                            borderRadius: '12px',
                            padding: '24px'
                        }}
                    >
                        <h2>{combination.name}</h2>

                        {combination.itemIds.map(itemId => {

                            const item = items.find(
                                item => item.id === itemId
                            );

                            return (
                                <p key={itemId}>
                                    {item
                                        ? `${item.name} – ${item.color ?? 'Keine Farbe'}`
                                        : `Item ${itemId}`}
                                </p>
                            );
                        })}
                        <button
                            onClick={() => deleteCombination(combination.id)}
                            disabled={deleting}
                        >
                            Löschen
                        </button>
                        <button
                            onClick={() => editCombination(combination.id)}
                            disabled={editing || deleting}
                        >
                            Bearbeiten
                        </button>

                    </article>
                ))}

            </div>

        </main>
    );
}

