import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Cita, Mascota, PersonalMedico, Servicio } from '../core/models/models';
import { CitasService } from '../core/services/citas.service';
import { MascotasService } from '../core/services/mascotas.service';
import { PersonalMedicoService } from '../core/services/personal-medico.service';
import { ServiciosService } from '../core/services/servicios.service';

@Component({
  selector: 'app-citas',
  imports: [FormsModule, DatePipe],
  templateUrl: './citas.html',
  styleUrl: './citas.css',
})
export class Citas implements OnInit {
  private readonly citasService = inject(CitasService);
  private readonly mascotasService = inject(MascotasService);
  private readonly serviciosService = inject(ServiciosService);
  private readonly personalMedicoService = inject(PersonalMedicoService);

  citas = signal<Cita[]>([]);
  mascotas = signal<Mascota[]>([]);
  servicios = signal<Servicio[]>([]);
  veterinarios = signal<PersonalMedico[]>([]);
  mensaje = signal('');
  esError = signal(false);
  errores = signal<Record<string, string>>({});
  fechaFiltro = '';
  cita: Cita = this.nuevaCita();
  readonly minimo = this.ahora();

  ngOnInit(): void {
    this.cargarCitas();
    this.mascotasService.obtenerTodos().subscribe({
      next: data => this.mascotas.set(data.filter(m => m.estadoRegistro !== false)),
      error: () => this.mostrar('No se pudieron cargar las mascotas.', true),
    });
    this.serviciosService.obtenerTodos().subscribe({
      next: data => this.servicios.set(data.filter(s => s.estadoRegistro !== false)),
      error: () => this.mostrar('No se pudieron cargar los servicios.', true),
    });
    this.personalMedicoService.obtenerTodos().subscribe({
      next: data => this.veterinarios.set(data.filter(p => p.estadoRegistro !== false)),
      error: () => this.mostrar('No se pudo cargar el personal médico.', true),
    });
  }

  cargarCitas(): void {
    this.citasService.listar(this.fechaFiltro || undefined).subscribe({
      next: data => this.citas.set(data),
      error: () => this.mostrar('No se pudieron cargar las citas.', true),
    });
  }

  verTodas(): void {
    this.fechaFiltro = '';
    this.cargarCitas();
  }

  guardar(): void {
    const datos: Cita = {
      ...this.cita,
      fechaHora: this.cita.fechaHora || null,
      observaciones: this.cita.observaciones?.trim() || null,
    };

    this.errores.set({});
    this.citasService.crear(datos).subscribe({
      next: () => {
        this.cancelar();
        this.mostrar('Cita registrada.', false);
        this.cargarCitas();
      },
      error: err => {
        this.errores.set(err.error?.validationErrors ?? {});
        this.mostrar(err.error?.message ?? 'No se pudo registrar la cita.', true);
      },
    });
  }

  cancelarCita(item: Cita): void {
    if (!item.id || !confirm(`¿Cancelar la cita de ${item.mascotaNombre}?`)) {
      return;
    }
    this.citasService.cancelar(item.id).subscribe({
      next: () => {
        this.mostrar('Cita cancelada. El horario quedó libre.', false);
        this.cargarCitas();
      },
      error: err => this.mostrar(err.error?.message ?? 'No se pudo cancelar la cita.', true),
    });
  }

  cancelar(): void {
    this.cita = this.nuevaCita();
    this.errores.set({});
    this.mensaje.set('');
  }

  private mostrar(texto: string, error: boolean): void {
    this.mensaje.set(texto);
    this.esError.set(error);
  }

  private nuevaCita(): Cita {
    return {
      mascotaId: null,
      servicioId: null,
      personalMedicoId: null,
      fechaHora: '',
      observaciones: '',
    };
  }

  private ahora(): string {
    const fecha = new Date();
    fecha.setMinutes(fecha.getMinutes() - fecha.getTimezoneOffset());
    return fecha.toISOString().slice(0, 16);
  }
}
