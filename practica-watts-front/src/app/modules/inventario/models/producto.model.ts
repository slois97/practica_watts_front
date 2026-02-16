export interface Producto {
  id: number;
  nombre: string;
  codigoBase: string;
  caracteristicasTecnicas: string;
  imagenUrl?: string;
  activo: boolean;
  fechaCreacion: string;
  fechaModificacion: string;
  creadoPor: string;
  modificadoPor: string;
}

export interface ProductoRequest {
  nombre: string;
  caracteristicasTecnicas: string;
}