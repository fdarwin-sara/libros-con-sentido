import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatExpansionModule } from '@angular/material/expansion';
import { organization } from '../../content/organization';
import { areas, series } from '../../content/editorial';
import { NewsletterService } from '../../services/newsletter.service';

@Component({
  selector: 'lcs-root',
  imports: [ReactiveFormsModule, MatButtonModule, MatCheckboxModule, MatFormFieldModule, MatInputModule, MatExpansionModule],
  templateUrl: './home.component.html',
})
export class HomeComponent {
  private readonly newsletter = inject(NewsletterService);
  readonly organization = organization;
  readonly menuOpen = signal(false);
  readonly busy = signal(false);
  readonly message = signal('');
  readonly form = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email, Validators.maxLength(254)] }),
    consent: new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] }),
    website: new FormControl('', { nonNullable: true }),
  });
  readonly areas = areas;
  readonly series = series;

  async subscribe() {
    this.form.markAllAsTouched();
    if (this.busy()) return;
    if (this.form.invalid) {
      this.message.set('Revisa tu correo y confirma que quieres recibir el boletín.');
      return;
    }
    this.busy.set(true);
    this.message.set('');
    try {
      await this.newsletter.subscribe(this.form.getRawValue());
      this.form.reset();
      this.message.set('¡Listo! Tu correo quedó registrado para el boletín.');
    } catch (error) {
      this.message.set(error instanceof HttpErrorResponse && error.status === 429
        ? 'Hubo varios intentos seguidos. Espera un minuto y vuelve a intentarlo.'
        : error instanceof HttpErrorResponse && error.status === 503
          ? 'Las suscripciones todavía no están disponibles.'
          : 'No pudimos registrar tu correo. Inténtalo más tarde.');
    } finally {
      this.busy.set(false);
    }
  }
}
