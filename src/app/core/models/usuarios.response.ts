export interface UsuariosResponse {
    usuarios:Usuario[],
}



export interface Usuario {
    id: number;
    rolId: number;
    rolNombre: string;
    nombre: string;
    email: string;
    telefono: string | null;
    estadoRegistro: boolean;
    bloqueado: boolean;
    fechaCreacion: Date;
    fechaModificacion: null;
}

export interface Rol {
    id: number;
    nomRol: string;
}
