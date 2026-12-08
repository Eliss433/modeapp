
import { useMemo } from "react";

import type { Item } from "../types/Item";
import type {
    ItemFilters,
    SortCriterion,
    SortDirection
} from "../types/SortAndFilter";

interface UseFilteredItemsProps {
    items: Item[];
    filters: ItemFilters;
    sortCriterion: SortCriterion | "";
    sortDirection: SortDirection;
}

function useFilteredItems({
    items,
    filters,
    sortCriterion,
    sortDirection
}: UseFilteredItemsProps): Item[] {

    return useMemo(() => {

        const filtered = items.filter(item => {

            const matchesCategory =
                filters.category === "all" ||
                item.category === filters.category;

            const matchesColor =
                filters.color === "all" ||
                item.color === filters.color;

            const matchesSeason =
                filters.season === "all" ||
                item.season === filters.season;

            const matchesOccasion =
                filters.occasion === "all" ||
                item.occasion === filters.occasion;

            const matchesBorrowed =
                filters.borrowed === "all" ||
                (filters.borrowed === "yes" && item.borrowed) ||
                (filters.borrowed === "no" && !item.borrowed);

            return (
                matchesCategory &&
                matchesColor &&
                matchesSeason &&
                matchesOccasion &&
                matchesBorrowed
            );
        });

        if (!sortCriterion) return filtered;

        return [...filtered].sort((a, b) => {

            let comparison = 0;

            switch (sortCriterion) {

                case "name":
                    comparison = a.name.localeCompare(b.name);
                    break;

                case "category":
                    comparison = a.category.localeCompare(b.category);
                    break;

                case "color":
                    comparison = (a.color ?? "").localeCompare(b.color ?? "");
                    break;

                case "price":
                    if (a.price === null && b.price === null) return 0;
                    if (a.price === null) return 1;
                    if (b.price === null) return -1;

                    comparison = a.price - b.price;
                    break;
            }

            return sortDirection === "asc"
                ? comparison
                : -comparison;
        });

    }, [items, filters, sortCriterion, sortDirection]);
}

export default useFilteredItems;
