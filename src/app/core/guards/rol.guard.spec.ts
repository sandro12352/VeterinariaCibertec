import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { rolGuard } from './rol.guard';

describe('rolGuard', () => {
  const ejecutar = (rolUsuario: string, ...permitidos: string[]) => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { tieneRol: (rol: string) => rol === rolUsuario } },
      ],
    });
    return TestBed.runInInjectionContext(() =>
      rolGuard(...permitidos)({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
    );
  };

  it('permite entrar con uno de los roles indicados', () => {
    expect(ejecutar('ROLE_VETERINARIO', 'ROLE_ADMIN', 'ROLE_VETERINARIO')).toBe(true);
  });

  it('envía al panel a quien no tiene el rol', () => {
    expect(String(ejecutar('ROLE_RECEPCIONISTA', 'ROLE_ADMIN'))).toBe('/dashboard');
  });
});
