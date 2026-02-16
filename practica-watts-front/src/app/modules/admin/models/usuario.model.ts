import { Rol } from './rol.model';

export interface Usuario {
  id: number;
  username: string;
  email: string;
  passwordHash?: string;
  rol: Rol;
  activo: boolean;
}