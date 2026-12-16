import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Citas } from './citas';

describe('Citas', () => {
  let fixture: ComponentFixture<Citas>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Citas],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Citas);
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('/api/v1/citas').flush([]);
    http.expectOne('/api/v1/mascotas').flush([]);
    http.expectOne('/api/v1/servicios').flush([]);
    http.expectOne('/api/v1/personal-medico').flush([]);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('muestra junto a la fecha el cruce de horario que devuelve la API', async () => {
    fixture.componentInstance.guardar();
    http.expectOne({ method: 'POST', url: '/api/v1/citas' }).flush(
      {
        message: 'El veterinario ya tiene una cita de 10:00 a 10:30',
        validationErrors: { fechaHora: 'El veterinario ya tiene una cita de 10:00 a 10:30' },
      },
      { status: 409, statusText: 'Conflict' }
    );
    await fixture.whenStable();

    const campo = fixture.nativeElement.querySelector('#fechaHora').parentElement;
    expect(campo.textContent).toContain('El veterinario ya tiene una cita de 10:00 a 10:30');
  });

  it('envía la fecha vacía como null para que la API responda con el campo obligatorio', () => {
    fixture.componentInstance.guardar();

    const solicitud = http.expectOne({ method: 'POST', url: '/api/v1/citas' });
    expect(solicitud.request.body).toMatchObject({ fechaHora: null, observaciones: null });
    solicitud.flush({ id: 1 });
    http.expectOne('/api/v1/citas').flush([]);
  });

  it('filtra por fecha y cancela una cita programada', () => {
    fixture.componentInstance.fechaFiltro = '2026-12-18';
    fixture.componentInstance.cargarCitas();
    http.expectOne(r => r.url === '/api/v1/citas' && r.params.get('fecha') === '2026-12-18').flush([]);

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    fixture.componentInstance.cancelarCita({
      id: 7, mascotaId: 1, mascotaNombre: 'Rocky', servicioId: 1, personalMedicoId: 1,
      fechaHora: '2026-12-18T10:00:00', observaciones: null, estado: 'Programada',
    });

    http.expectOne({ method: 'PATCH', url: '/api/v1/citas/7/cancelacion' }).flush({ id: 7, estado: 'Cancelada' });
    http.expectOne(r => r.url === '/api/v1/citas' && r.params.get('fecha') === '2026-12-18').flush([]);
  });
});
