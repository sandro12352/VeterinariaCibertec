export interface UsuarioRequest{
    rolId:number,
    nombre:string,
    password:string | null,
    email:string,
    telefono?:string | null,
} 
