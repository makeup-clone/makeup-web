export interface ICategory {
    id: number;
    name: string;
    urlSlug: string;
    priority: number;
    parentId: number | null;
    children?: ICategory[];
}