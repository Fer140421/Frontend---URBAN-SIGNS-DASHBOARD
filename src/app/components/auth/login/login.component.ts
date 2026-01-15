import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { LoginService } from '../../../core/services/login/login.service';
import { CommonModule } from '@angular/common';
import { LoadingService } from '../../../core/services/loading/loading.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterModule, CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {

  loadingService = inject(LoadingService)
  mostrarContrasenia: boolean = false;
  regForm: any;

  showErrorMsg = signal(false);
  errorAutenticacion = signal('');
  errorLoginInvalido = signal(false);
  isLoading = signal(false);


  constructor(private fb: FormBuilder, private router: Router, private loginService: LoginService) {
    this.regForm = this.fb.group({
      usuario: ['', [Validators.required, Validators.minLength(2)]],
      contrasenia: ['', [Validators.required, Validators.maxLength(200), Validators.minLength(3)]]
    });
  }

  get fu() {
    return this.regForm.controls;
  }

  login() {
    // Validar formulario
    if (!this.regForm.valid) {
      this.showErrorMsg.set(true);
      this.regForm.markAllAsTouched();
      return;
    }

    // Reset errores
    this.showErrorMsg.set(false);
    this.errorAutenticacion.set('');
    this.errorLoginInvalido.set(false);
    this.isLoading.set(true);

    const xlog = this.regForm.get('usuario')?.value;
    const xclave = this.regForm.get('contrasenia')?.value;

    this.loginService.login(xlog, xclave).subscribe({
      next: (response) => {
        console.log('Login exitoso:', response);
        this.isLoading.set(false);
        // ✅ La redirección ahora se hace en el servicio
        // Si quieres hacerla aquí, descomenta la siguiente línea:
        // this.router.navigate(['/home']);
      },
      error: (error: any) => {
        console.error('Error de autenticación:', error);
        this.isLoading.set(false);

        if (error.status === 401 || error.status === 403) {
          this.errorLoginInvalido.set(true);
          this.errorAutenticacion.set('Usuario o contraseña incorrectos.');
        } else {
          this.errorAutenticacion.set('Error al conectar con el servidor. Intenta nuevamente.');
        }
      }
    });
  }
}
