export type SortCriterion =
    | "name"
    | "category"
    | "color"
    | "price";

export type SortDirection = "asc" | "desc";

export interface ItemFilters {
    category: string;
    color: string;
    season: string;
    occasion: string;
    borrowed: "all" | "yes" | "no";
}