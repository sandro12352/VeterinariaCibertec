import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let pruebas: HttpTestingController;
  let cierres: number;
  let destinos: string[][];

  beforeEach(() => {
    cierres = 0;
    destinos = [];
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { obtenerToken: () => 'token', logout: () => cierres++ } },
        { provide: Router, useValue: { navigate: (ruta: string[]) => destinos.push(ruta) } },
      ],
    });
    http = TestBed.inject(HttpClient);
    pruebas = TestBed.inject(HttpTestingController);
  });

  const responder = (url: string, status: number) => {
    http.get(url).subscribe({ error: () => undefined });
    pruebas.expectOne(url).flush(null, { status, statusText: 'Error' });
  };

  it('cierra la sesión cuando la API responde 401', () => {
    responder('/api/v1/clientes', 401);
    expect(cierres).toBe(1);
    expect(destinos).toEqual([['/auth/login']]);
  });

  it('mantiene la sesión ante otros errores o un inicio de sesión fallido', () => {
    responder('/api/v1/usuarios', 403);
    responder('/api/v1/auth/login', 401);
    expect(cierres).toBe(0);
    expect(destinos).toEqual([]);
  });
});
