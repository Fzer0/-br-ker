import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface MensajeEnviado {
  mensaje: string;
  timestamp: string;
}

interface RespuestaEnvio {
  success: boolean;
  mensaje: string;
  timestamp: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  private http = inject(HttpClient);

  readonly PRODUCER_URL = 'http://localhost:3000';

  mensajeInput = '';
  confirmacion = '';
  errorMsg = '';
  enviando = false;
  historial: MensajeEnviado[] = [];

  enviarMensaje(): void {
    if (!this.mensajeInput.trim()) {
      this.errorMsg = 'Por favor ingresa un mensaje antes de enviar.';
      this.confirmacion = '';
      return;
    }

    this.enviando = true;
    this.confirmacion = '';
    this.errorMsg = '';

    this.http
      .post<RespuestaEnvio>(`${this.PRODUCER_URL}/enviar`, {
        mensaje: this.mensajeInput.trim()
      })
      .subscribe({
        next: (res) => {
          this.confirmacion = `Mensaje enviado al broker a las ${new Date(res.timestamp).toLocaleTimeString('es')}`;
          this.historial.unshift({ mensaje: res.mensaje, timestamp: res.timestamp });
          this.mensajeInput = '';
          this.enviando = false;
        },
        error: () => {
          this.errorMsg = 'No se pudo conectar al productor. ¿Está corriendo en el puerto 3000?';
          this.enviando = false;
        }
      });
  }

  limpiarHistorial(): void {
    this.historial = [];
  }
}
