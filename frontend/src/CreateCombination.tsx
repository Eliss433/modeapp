import { useState, useEffect } from "react";
import type { FormEvent } from "react";

//aufbau Kleidungsstueck
interface Item {
    id: number;
    name: string;
    color: string | null;
    category: string;
    borrowed: boolean;
}

//Unterseite zum manuellen Zusammenstellen eigener Outfits
export default function CreateCombination() {
    const ownerId = 1; // vorläufig, bis die Anmeldung umgesetzt ist

    const [items, setItems] = useState<Item[]>([]);
    const [error, setError] = useState('');
    //angabe eigene Kombi
    const[name, setName] = useState('');
    const[description, setDescription] = useState('');
    const [season, setSeason] = useState('');
    const [occasion, setOccasion] = useState('');

    // Speichert die IDs der ausgewählten Kleidungsstücke
    const [selectedItemIds, setSelectedItemIds] = useState<number[]>([]);

    // Lädt die verfügbaren Kleidungsstücke des Users
    async function loadItems() {
        try {
            const response = await fetch(`/api/items/user/${ownerId}`);

            if (!response.ok) {
                throw new Error('Laden fehlgeschlagen');
            }

            const data: Item[] = await response.json();

            // Ausgeliehene Kleidungsstücke ausschließen
            setItems(data.filter(item => !item.borrowed));

        } catch {
            setError('Kleidungsstücke konnten nicht geladen werden.');
        }
    }

    // Fügt ein Kleidungsstück zur Auswahl hinzu oder entfernt es
    function toggleItem(itemId: number) {

        if (selectedItemIds.includes(itemId)) {
            setSelectedItemIds(selectedItemIds.filter(id => id !== itemId));
        } else {
            setSelectedItemIds([...selectedItemIds, itemId]);
        }
    }
        /** Speichert die selbst erstellte Kombination im Backend. */
        async function saveCombination(event: FormEvent<HTMLFormElement>) {

            // Verhindert das Neuladen der Seite beim Absenden
            event.preventDefault();

            setError('');

            // Überprüft, ob mindestens ein Kleidungsstück ausgewählt wurde
            if (selectedItemIds.length === 0) {
                setError('Bitte mindestens ein Kleidungsstück auswählen.');
                return;
            }
            // Ermittelt die ausgewählten Kleidungsstücke
            const selectedItems = items.filter(item =>
                selectedItemIds.includes(item.id)
            );

        // Prüft, welche Kleidungskategorien vorhanden sind
            const hasTop = selectedItems.some(item => item.category === 'TOP');
            const hasBottom = selectedItems.some(item => item.category === 'BOTTOM');
            const hasFullBody = selectedItems.some(item => item.category === 'FULL_BODY');
            const hasShoes = selectedItems.some(item => item.category === 'SHOES');

        // Prüft, ob das Outfit vollständig ist
            const isComplete = (hasFullBody || (hasTop && hasBottom)) && hasShoes;

        // Warnt bei unvollständigen Outfits, erlaubt aber trotzdem das Speichern
            if (!isComplete) {
                const confirmed = window.confirm(
                    'Dein Outfit ist möglicherweise unvollständig. ' +
                    'Hast du ein Oberteil, Unterteil oder Schuhe vergessen? ' +
                    'Möchtest du es trotzdem speichern?'
                );

                if (!confirmed) {
                    return;
                }
            }

            try {
                const response = await fetch(`/api/combinations?ownerId=${ownerId}`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        name: name.trim(),
                        description: description || null,
                        season: season || null,
                        occasion: occasion || null,
                        itemIds: selectedItemIds
                    })
                });

                if (!response.ok) {
                    throw new Error('Speichern fehlgeschlagen');
                }

                alert('Kombination erfolgreich gespeichert!');

                // Eingabefelder und Auswahl nach dem Speichern zurücksetzen
                setName('');
                setDescription('');
                setSeason('');
                setOccasion('');
                setSelectedItemIds([]);

            } catch {
                setError('Die Kombination konnte nicht gespeichert werden.');
            }

    }

    // Lädt die Kleidungsstücke beim Öffnen der Unterseite
    useEffect(() => {
        loadItems();
    }, []);

    return (
        <main style={{ padding: '32px' }}>

            <h1>Eigene Kombination erstellen</h1>

            <p>
                Stelle dein eigenes Outfit aus deinem Kleiderschrank zusammen.
            </p>
            <form onSubmit={saveCombination}>
            <h2>Angaben zur Kombination</h2>

            {/* Name der Kombination */}
            <div>
                <label>
                    Name:
                    <input
                        type="text"
                        value={name}
                        onChange={event => setName(event.target.value)}
                        required
                    />
                </label>
            </div>

            {/* Optionale Beschreibung */}
            <div>
                <label>
                    Beschreibung:
                    <textarea
                        value={description}
                        onChange={event => setDescription(event.target.value)}
                        maxLength={1000}
                    />
                </label>
            </div>

            {/* Auswahl der Jahreszeit */}
            <div>
                <label>
                    Jahreszeit:
                    <select
                        value={season}
                        onChange={event => setSeason(event.target.value)}
                    >
                        <option value="">Bitte auswählen</option>
                        <option value="SPRING">Frühling</option>
                        <option value="SUMMER">Sommer</option>
                        <option value="AUTUMN">Herbst</option>
                        <option value="WINTER">Winter</option>
                        <option value="MODERATE">Mild</option>
                        <option value="ALL_SEASONS">Ganzjährig</option>
                    </select>
                </label>
            </div>

            {/* Auswahl des Anlasses */}
            <div>
                <label>
                    Anlass:
                    <select
                        value={occasion}
                        onChange={event => setOccasion(event.target.value)}
                    >
                        <option value="">Bitte auswählen</option>
                        <option value="UNI">Uni</option>
                        <option value="DATE">Date</option>
                        <option value="PARTY">Party</option>
                        <option value="WORK">Arbeit</option>
                        <option value="OUTDOOR">Outdoor</option>
                        <option value="SPORT">Sport</option>
                        <option value="FORMAL">Festlich</option>
                    </select>
                </label>
            </div>
            <h2>Mein Kleiderschrank</h2>

            {error && <p role="alert">{error}</p>}

            {/* Kleidungsstücke mit Auswahlmöglichkeit anzeigen */}
            {items.map(item => (
                <div key={item.id}>
                    <label>
                        <input
                            type="checkbox"
                            checked={selectedItemIds.includes(item.id)}
                            onChange={() => toggleItem(item.id)}
                        />
                        {item.name} – {item.color}
                    </label>
                </div>
            ))}

            <p>Ausgewählte Kleidungsstücke: {selectedItemIds.length}</p>
                <button type="submit">
                    Kombination speichern
                </button>

            </form>

        </main>
    );
}