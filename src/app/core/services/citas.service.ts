import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cita } from '../models/models';

@Injectable({ providedIn: 'root' })
export class CitasService {
  private apiUrl = '/api/v1/citas';

  constructor(private http: HttpClient) {}

  listar(fecha?: string): Observable<Cita[]> {
    return this.http.get<Cita[]>(this.apiUrl, { params: fecha ? { fecha } : {} });
  }

  crear(cita: Cita): Observable<Cita> {
    return this.http.post<Cita>(this.apiUrl, cita);
  }

  cancelar(id: number): Observable<Cita> {
    return this.http.patch<Cita>(`${this.apiUrl}/${id}/cancelacion`, null);
  }
}
