import { Page } from "../../../shared/models/page.model";

export enum RolProyecto {
    PROPIETARIO = 'PROPIETARIO',
    EDITOR = 'EDITOR',
    LECTOR = 'LECTOR'
}

export interface Proyecto {
    id: number;
    nombre: string;
    descripcion: string;
    miRol: RolProyecto;
    fechaCreacion: string;
    cantidadMiembros: number;
}

export interface ProyectoRequest {
    nombre: string;
    descripcion: string;
}

export interface InvitarUsuarioRequest {
    username: string;
    rol: RolProyecto;
}

export interface Archivo {
    id: number;
    nombreOriginal: string;
    tipo: string;
    tamano: number; // en bytes
    subidoPor: string;
    fechaSubida: string;
}