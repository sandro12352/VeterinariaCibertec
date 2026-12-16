import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AtencionComponent } from './atencion.component';

describe('AtencionComponent', () => {
  let fixture: ComponentFixture<AtencionComponent>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AtencionComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(AtencionComponent);
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    for (const url of ['/api/v1/atenciones', '/api/v1/servicios', '/api/v1/personal-medico', '/api/v1/historiales']) {
      http.expectOne(url).flush([]);
    }
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('usa estados que la API reconoce', () => {
    expect(fixture.componentInstance.atencion.estado).toBe('Pendiente');
    const valores = [...fixture.nativeElement.querySelectorAll('#estado option')].map((o: HTMLOptionElement) => o.value);
    expect(valores).toEqual(['', 'Pendiente', 'EnProceso', 'Completada', 'Cancelada']);
  });
});
