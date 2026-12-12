export interface IAdminProductListItem {
    id: number;
    name: string;
    urlSlug: string;
    brandId: number;
    brandName: string;
    categoryId: number;
    categoryName: string;
    mainImageUrl: string | null;
    minPrice: number | null;
    variantsCount: number;
    totalQuantity: number;
    dateCreated: string;
}

export interface IProductImage {
    id: number;
    imageUrl: string;
    priority: number;
}

export interface IProductVariant {
    id: number;
    sku: string;
    volume: string;
    price: number;
    oldPrice: number | null;
    quantity: number;
    imageUrl: string | null;
}

export interface IAdminProduct {
    id: number;
    name: string;
    urlSlug: string;
    brandId: number;
    brandName: string;
    categoryId: number;
    categoryName: string;
    shortDescription: string;
    description: string;
    directionsForUse: string;
    averageRating: number;
    reviewsCount: number;
    dateCreated: string;
    images: IProductImage[];
    variants: IProductVariant[];
}

export interface IAdminProductFilter {
    search?: string;
    categoryId?: number | null;
    brandId?: number | null;
    page: number;
    pageSize: number;
}

export interface IProductUpdate {
    id: number;
    body: FormData;
}
