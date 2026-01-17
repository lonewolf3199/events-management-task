export interface Category {
    id: string;
    name: string;
}
export interface Event {
    id: string;
    name: string;
    description?: string;
    start_date_time: string;
    end_date_time: string;
    categories: Category[];
}