import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Clientes } from './clientes';

describe('Clientes', () => {
  let fixture: ComponentFixture<Clientes>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Clientes],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Clientes);
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('/api/v1/clientes').flush([]);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('muestra junto a cada campo el error que devuelve la API', async () => {
    fixture.componentInstance.guardar();
    http.expectOne({ method: 'POST', url: '/api/v1/clientes' }).flush(
      {
        message: 'Los datos enviados no son válidos',
        validationErrors: { documentoIdentidad: 'El DNI debe tener 8 dígitos' },
      },
      { status: 400, statusText: 'Bad Request' }
    );
    await fixture.whenStable();

    const campo = fixture.nativeElement.querySelector('#documentoIdentidad').parentElement;
    expect(campo.textContent).toContain('El DNI debe tener 8 dígitos');
  });

  it('envía vacíos como null para que los datos opcionales no fallen', () => {
    Object.assign(fixture.componentInstance.cliente, {
      nombre: ' Cliente Ficticio ', documentoIdentidad: '12345678', consentimiento: true,
    });
    fixture.componentInstance.guardar();

    const solicitud = http.expectOne({ method: 'POST', url: '/api/v1/clientes' });
    expect(solicitud.request.body).toMatchObject({
      nombre: 'Cliente Ficticio', telefono: null, email: null, consentimiento: true,
    });
    solicitud.flush({ id: 1 });
    http.expectOne({ method: 'GET', url: '/api/v1/clientes' }).flush([]);
  });
});
