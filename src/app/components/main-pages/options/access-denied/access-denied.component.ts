import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';

@Component({
  selector: 'app-access-denied',
  standalone: true,
  imports: [RouterModule],
  template: `
    <section class="mx-auto mt-12 max-w-xl rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-sm">
      <div class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700" aria-hidden="true">
        <svg class="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 9v4" />
          <path d="M12 17h.01" />
          <path d="M10.3 3.9 1.8 18.2A2 2 0 0 0 3.5 21h17a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0Z" />
        </svg>
      </div>
      <h1 class="text-xl font-bold text-gray-900">{{ verificationFailed ? 'No se pudo verificar el acceso' : 'No tienes acceso a este módulo' }}</h1>
      <p class="mt-2 text-sm leading-6 text-gray-600">
        {{ verificationFailed ? 'No pudimos consultar tus permisos. Comprueba tu conexión e inténtalo de nuevo.' : 'Tu sesión sigue activa. Si necesitas entrar, solicita que revisen los permisos de tu usuario.' }}
      </p>
      <a routerLink="/home/welcome" class="mt-6 inline-flex rounded-lg bg-black px-4 py-2 text-sm font-semibold text-[#FFD000] hover:bg-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500">
        Volver al inicio
      </a>
    </section>
  `
})
export class AccessDeniedComponent {
  readonly verificationFailed = inject(ActivatedRoute).snapshot.queryParamMap.has('verificationFailed');
}
