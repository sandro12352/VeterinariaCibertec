import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Cliente } from '../core/models/models';
import { ClientesService } from '../core/services/clientes.service';

@Component({
  selector: 'app-clientes',
  imports: [FormsModule, DatePipe],
  templateUrl: './clientes.html',
  styleUrl: './clientes.css',
})
export class Clientes implements OnInit {
  private readonly clientesService = inject(ClientesService);

  clientes = signal<Cliente[]>([]);
  mensaje = signal('');
  esError = signal(false);
  errores = signal<Record<string, string>>({});
  cliente: Cliente = this.nuevoCliente();

  ngOnInit(): void {
    this.cargarClientes();
  }

  cargarClientes(): void {
    this.clientesService.obtenerTodos().subscribe({
      next: data => this.clientes.set(data),
      error: () => this.mostrar('No se pudieron cargar los clientes.', true),
    });
  }

  guardar(): void {
    const editando = !!this.cliente.id;
    const datos: Cliente = {
      ...this.cliente,
      nombre: this.cliente.nombre.trim(),
      documentoIdentidad: this.cliente.documentoIdentidad.trim(),
      telefono: this.cliente.telefono?.trim() || null,
      email: this.cliente.email?.trim() || null,
    };

    this.errores.set({});
    const solicitud = editando
      ? this.clientesService.actualizar(datos.id!, datos)
      : this.clientesService.crear(datos);

    solicitud.subscribe({
      next: () => {
        this.cancelar();
        this.mostrar(editando ? 'Cliente actualizado.' : 'Cliente registrado.', false);
        this.cargarClientes();
      },
      error: err => {
        this.errores.set(err.error?.validationErrors ?? {});
        this.mostrar(err.error?.message ?? 'No se pudo guardar el cliente.', true);
      },
    });
  }

  editar(item: Cliente): void {
    this.cliente = { ...item, tipoDocumento: item.tipoDocumento ?? 'DNI' };
    this.errores.set({});
    this.mensaje.set('');
  }

  revocar(item: Cliente): void {
    if (!item.id || !confirm(`¿Revocar el consentimiento de ${item.nombre}?`)) {
      return;
    }
    this.clientesService.revocarConsentimiento(item.id).subscribe({
      next: () => {
        this.mostrar('Consentimiento revocado.', false);
        this.cargarClientes();
      },
      error: err => this.mostrar(err.error?.message ?? 'No se pudo revocar el consentimiento.', true),
    });
  }

  cancelar(): void {
    this.cliente = this.nuevoCliente();
    this.errores.set({});
    this.mensaje.set('');
  }

  private mostrar(texto: string, error: boolean): void {
    this.mensaje.set(texto);
    this.esError.set(error);
  }

  private nuevoCliente(): Cliente {
    return {
      nombre: '',
      direccion: '',
      tipoDocumento: 'DNI',
      documentoIdentidad: '',
      telefono: '',
      email: '',
      consentimiento: false,
      estadoRegistro: true,
    };
  }
}
