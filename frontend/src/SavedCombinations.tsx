/**
 *
 * Combination[]    Array mit gespeicherten Outfits
 * setCombinations()    Speichert die erhaltenen Outfits im State
 * useEffect()  Führt beim Öffnen der Unterseite den Datenabruf aus
 * map()    Erstellt für jedes gespeicherte Outfit eine Karte
 * find()   Findet das Kleidungsstück anhand seiner ID
 *
 */
import { useEffect, useState } from 'react';

interface Combination {
    id: number;
    name: string;
    itemIds: number[];
    description: string | null;
    season: string | null;
    occasion: string | null;
}

// Aufbau der paginierten Antwort vom Backend
interface PaginatedResponse {
    content: Combination[];
    page: {
        size: number;
        number: number;
        totalElements: number;
        totalPages: number;
    };
}

interface Item {
    id: number;
    name: string;
    color: string | null;
    category: string;
    borrowed: boolean;
}

export default function SavedCombinations() {

    const ownerId = 1;

    const [combinations, setCombinations] = useState<Combination[]>([]);
    const [items, setItems] = useState<Item[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deleting, setDeleting] = useState(false);
    const [editing, setEditing] = useState(false);

    // Speichert die Kombination, die aktuell bearbeitet wird
    const [editingCombination, setEditingCombination] =
        useState<Combination | null>(null);

    // Speichert die aktuelle Seite und die Gesamtanzahl der Seiten
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [reloadVersion, setReloadVersion] = useState(0);

    const size = 2; // Anzahl der Kombinationen pro Seite


    /** Lädt gespeicherte Kombinationen und Kleidungsstücke. */
    useEffect(() => {

        async function loadCombinations() {

            // Zeigt den Ladezustand auch beim Seitenwechsel an
            setLoading(true);
            setError('');

            try {
                const response = await fetch(
                    `/api/combinations/user/${ownerId}?page=${page}&size=${size}`
                );

                const itemsResponse = await fetch(
                    `/api/items/user/${ownerId}`
                );

                if (!response.ok || !itemsResponse.ok) {
                    throw new Error('API-Anfrage fehlgeschlagen');
                }

                // Liest die Kombinationen und Seiteninformationen aus der Antwort
                const data: PaginatedResponse = await response.json();

                setCombinations(data.content);
                setTotalPages(data.page.totalPages);

                // Verhindert eine ungültige Seite nach dem Löschen
                if (page > 0 && page >= data.page.totalPages) {
                    setPage(Math.max(0, data.page.totalPages - 1));
                }

                setItems(await itemsResponse.json());

            } catch {
                setError('Kombinationen konnten nicht geladen werden.');
            } finally {
                setLoading(false);
            }
        }

        loadCombinations();

    }, [page, reloadVersion]);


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

            // Lädt die aktuelle Seite nach dem Löschen erneut
            setReloadVersion(previous => previous + 1);

        } catch {
            window.alert('Das Outfit konnte nicht gelöscht werden.');
        } finally {
            setDeleting(false);
        }
    }


    /** Lädt eine gespeicherte Kombination zur Bearbeitung. */
    async function editCombination(id: number) {

        setEditing(true);

        try {
            const response = await fetch(`/api/combinations/${id}`);

            if (!response.ok) {
                throw new Error('Laden fehlgeschlagen');
            }

            const combination: Combination = await response.json();

            // Speichert die bisherige Kombination zur Bearbeitung
            setEditingCombination(combination);

        } catch {
            window.alert('Das Outfit konnte nicht geladen werden.');
        } finally {
            setEditing(false);
        }
    }


    /** Speichert die Änderungen einer bestehenden Kombination. */
    async function updateCombination() {

        if (!editingCombination) {
            return;
        }

        // Prüft, ob ein Name eingegeben wurde
        if (!editingCombination.name.trim()) {
            window.alert('Bitte einen Namen eingeben.');
            return;
        }

        // Prüft, ob mindestens ein Kleidungsstück ausgewählt wurde
        if (editingCombination.itemIds.length === 0) {
            window.alert('Bitte mindestens ein Kleidungsstück auswählen.');
            return;
        }

        // Ermittelt die ausgewählten Kleidungsstücke
        const selectedItems = items.filter(item =>
            editingCombination.itemIds.includes(item.id)
        );

        // Prüft die vorhandenen Kleidungskategorien
        const hasTop = selectedItems.some(item => item.category === 'TOP');
        const hasBottom = selectedItems.some(item => item.category === 'BOTTOM');
        const hasFullBody = selectedItems.some(item => item.category === 'FULL_BODY');
        const hasShoes = selectedItems.some(item => item.category === 'SHOES');

        // Prüft, ob das Outfit vollständig ist
        const isComplete = (hasFullBody || (hasTop && hasBottom)) && hasShoes;

        // Warnt bei unvollständigen Outfits, ohne das Speichern zu verbieten
        if (!isComplete) {
            if (!window.confirm(
                'Dein Outfit ist möglicherweise unvollständig. ' +
                'Möchtest du es trotzdem speichern?'
            )) {
                return;
            }
        }

        setEditing(true);

        try {
            const response = await fetch(
                `/api/combinations/${editingCombination.id}?ownerId=${ownerId}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        name: editingCombination.name.trim(),
                        description: editingCombination.description,
                        season: editingCombination.season,
                        occasion: editingCombination.occasion,
                        itemIds: editingCombination.itemIds
                    })
                }
            );

            if (!response.ok) {
                throw new Error('Bearbeiten fehlgeschlagen');
            }

            const updated: Combination = await response.json();

            // Aktualisiert die bearbeitete Kombination in der Anzeige
            setCombinations(previous =>
                previous.map(combination =>
                    combination.id === updated.id ? updated : combination
                )
            );

            // Lädt die aktuelle Seite nach dem Bearbeiten erneut
            setReloadVersion(previous => previous + 1);

            // Schließt den Bearbeitungsbereich
            setEditingCombination(null);

            window.alert('Kombination erfolgreich bearbeitet.');

        } catch {
            window.alert('Die Kombination konnte nicht gespeichert werden.');
        } finally {
            setEditing(false);
        }
    }

    return (
        <main style={{ padding: '32px' }}>

            <h1>Meine Kombinationen</h1>

            {/* Bearbeitungsbereich für die ausgewählte Kombination */}
            {editingCombination && (
                <section>
                    <h2>Kombination bearbeiten</h2>

                    <label>
                        Name:
                        <input
                            type="text"
                            value={editingCombination.name}
                            onChange={event => setEditingCombination({
                                ...editingCombination,
                                name: event.target.value
                            })}
                        />
                    </label>

                    <h3>Kleidungsstücke auswählen</h3>

                    {items
                        .filter(item => !item.borrowed ||
                            editingCombination.itemIds.includes(item.id))
                        .map(item => (
                            <div key={item.id}>
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={editingCombination.itemIds.includes(item.id)}
                                        onChange={() => {
                                            const selectedIds = editingCombination.itemIds;

                                            setEditingCombination({
                                                ...editingCombination,
                                                itemIds: selectedIds.includes(item.id)
                                                    ? selectedIds.filter(id => id !== item.id)
                                                    : [...selectedIds, item.id]
                                            });
                                        }}
                                    />
                                    {item.name} – {item.color}
                                </label>
                            </div>
                        ))}

                    <button
                        onClick={updateCombination}
                        disabled={editing}
                    >
                        Änderungen speichern
                    </button>

                    <button onClick={() => setEditingCombination(null)}>
                        Abbrechen
                    </button>
                </section>
            )}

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

            {/* Navigation zwischen den Seiten */}
            <div>
                <button
                    disabled={page === 0 || loading || editing || deleting}
                    onClick={() => setPage(previous => previous - 1)}
                >
                    Zurück
                </button>

                <span>
                    Seite {totalPages === 0 ? 0 : page + 1} von {totalPages}
                </span>

                <button
                    disabled={page + 1 >= totalPages || loading || editing || deleting}
                    onClick={() => setPage(previous => previous + 1)}
                >
                    Weiter
                </button>
            </div>

        </main>
    );
}