import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Rol, Usuario } from '../models/usuarios.response';
import { UsuarioRequest } from '../models/usuarioRequest';

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {
  private readonly http = inject(HttpClient);


  obtenerUsuarios():Observable<Usuario[]>{
    return this.http.get<Usuario[]>('/api/v1/usuarios');
  }

  crearUsuario({nombre,password,email,rolId,telefono}:UsuarioRequest):Observable<Usuario>{
    return this.http.post<Usuario>('/api/v1/usuarios',{
      nombre,password,email,rolId,telefono
    })
  }

  obtenerRoles():Observable<Rol[]>{
    return this.http.get<Rol[]>('/api/v1/roles');
  }

  actualizarUsuario(id:number, request:UsuarioRequest):Observable<Usuario>{
    return this.http.put<Usuario>(`/api/v1/usuarios/${id}`, request);
  }

  desbloquearUsuario(id:number):Observable<Usuario>{
    return this.http.patch<Usuario>(`/api/v1/usuarios/${id}/desbloqueo`, null);
  }

  eliminarUsuario(usuario:Usuario){
    return this.http.delete(`/api/v1/usuarios/${usuario.id}`);
  }

}
