export interface InventarioStock {
    id: number;
    sku: string;
    productoNombre: string;
    almacenNombre: string;
    stock: number;
    talla?: string;
    color?: string;
}