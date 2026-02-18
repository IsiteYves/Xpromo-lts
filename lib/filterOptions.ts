export interface PriceRangeOption {
    id: string;
    label: string;
    min: number;
    max?: number | null;
}

export const PRICE_RANGE_OPTIONS: PriceRangeOption[] = [
    { id: "under-5", label: "Under $5", min: 0, max: 5 },
    { id: "5-10", label: "$5 - $10", min: 5, max: 10 },
    { id: "10-25", label: "$10 - $25", min: 10, max: 25 },
    { id: "25-50", label: "$25 - $50", min: 25, max: 50 },
    { id: "50-plus", label: "$50+", min: 50, max: null },
];

export const DECORATION_METHOD_OPTIONS = [
    "Screen Print",
    "Embroidery",
    "Laser Engraving",
    "Digital Print",
    "Pad Print",
    "Heat Transfer",
];

