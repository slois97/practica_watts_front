export interface Almacen {
  id: number;
  codigo: string;
  descripcion?: string;
  ubicacionMaps?: string;
  activo: boolean;
}

export interface AlmacenRequest {
  codigo: string;
  descripcion: string;
  ubicacionMaps?: string;
}