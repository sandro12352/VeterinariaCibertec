import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PersonalMedico } from '../core/models/models';
import { Usuario } from '../core/models/usuarios.response';
import { PersonalMedicoService } from '../core/services/personal-medico.service';
import { UsuarioService } from '../core/services/usuario.service';

@Component({
  selector: 'app-personal-medico',
  imports: [FormsModule],
  templateUrl: './personal-medico.html',
  styleUrl: './personal-medico.css',
})
export class PersonalMedicoo implements OnInit {
  private readonly personalMedicoService = inject(PersonalMedicoService);
  private readonly usuarioService = inject(UsuarioService);

  personal = signal<PersonalMedico[]>([]);
  usuarios = signal<Usuario[]>([]);
  mensaje = signal('');
  esError = signal(false);
  errores = signal<Record<string, string>>({});
  editandoId = signal<number | null>(null);
  formulario = this.nuevoFormulario();

  usuariosDisponibles = computed(() => {
    const ocupados = new Set(
      this.personal().filter(p => p.id !== this.editandoId()).map(p => p.usuarioId)
    );
    return this.usuarios().filter(u =>
      u.rolNombre === 'VETERINARIO' && u.estadoRegistro && !ocupados.has(u.id)
    );
  });

  ngOnInit(): void {
    this.cargarPersonal();
    this.usuarioService.obtenerUsuarios().subscribe({
      next: data => this.usuarios.set(data),
      error: () => this.mostrar('No se pudieron cargar los usuarios.', true),
    });
  }

  cargarPersonal(): void {
    this.personalMedicoService.obtenerTodos().subscribe({
      next: data => this.personal.set(data),
      error: () => this.mostrar('No se pudo cargar el personal médico.', true),
    });
  }

  guardar(): void {
    const id = this.editandoId();
    this.errores.set({});

    const datos = { ...this.formulario, usuarioId: this.formulario.usuarioId || null } as PersonalMedico;
    const solicitud = id
      ? this.personalMedicoService.actualizar(id, datos)
      : this.personalMedicoService.crear(datos);

    solicitud.subscribe({
      next: () => {
        this.cancelar();
        this.mostrar(id ? 'Perfil médico actualizado.' : 'Perfil médico registrado.', false);
        this.cargarPersonal();
      },
      error: err => {
        this.errores.set(err.error?.validationErrors ?? {});
        this.mostrar(err.error?.message ?? 'No se pudo guardar el perfil médico.', true);
      },
    });
  }

  editar(item: PersonalMedico): void {
    this.editandoId.set(item.id ?? null);
    this.formulario = {
      usuarioId: item.usuarioId,
      especialidad: item.especialidad,
      numColegiatura: item.numColegiatura ?? '',
    };
    this.errores.set({});
    this.mensaje.set('');
  }

  cancelar(): void {
    this.editandoId.set(null);
    this.formulario = this.nuevoFormulario();
    this.errores.set({});
    this.mensaje.set('');
  }

  private mostrar(texto: string, error: boolean): void {
    this.mensaje.set(texto);
    this.esError.set(error);
  }

  private nuevoFormulario() {
    return { usuarioId: 0, especialidad: '', numColegiatura: '' };
  }
}
