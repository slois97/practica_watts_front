export interface VarianteProductoInfo {
  id: number;
  nombre: string;
  codigoBase: string;
}

export interface Variante {
  id: number;
  sku: string;
  producto: VarianteProductoInfo;
  talla: string;
  color: string;
  precioVenta: number;
  precioCompra: number;
  imagenUrl?: string;
  fechaCreacion: string;
  fechaModificacion: string;
  creadoPor: string;
  modificadoPor: string;
}

export interface VarianteRequest {
  productoId: number;
  tallaId: number;
  colorId: number;
  precioVenta?: number;
  precioCompra?: number;
}