export type TipoMovimiento = 
  | 'COMPRA'
  | 'VENTA'
  | 'ENTRADA_FABRICACION'
  | 'SALIDA_DEFECTO'
  | 'SALIDA_REGALO'
  | 'ENTRADA_DEVOLUCION';

export interface MovimientoRequest {
  varianteSku: string;
  almacenId: number;
  cantidad: number;
  tipo: TipoMovimiento | null; // null para el estado inicial del formulario
  observaciones: string;
}

export interface MovimientoResponse {
  id: number;
  fechaCreacion: string;
  creadoPor: string;
  tipo: TipoMovimiento;
  cantidad: number;
  stockResultante: number;
  observaciones: string;
  // Datos aplanados del DTO
  sku: string;
  productoNombre: string;
  productoCaracteristicasTecnicas: string;
  talla: string;
  color: string;
  almacenDescripcion: string;
}