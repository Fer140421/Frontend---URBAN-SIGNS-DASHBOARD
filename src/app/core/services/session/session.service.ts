import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment'
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class SessionService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.API_URL}/session`;

  listarSesiones(
    page: number = 0,
    size: number = 10,
    estado?: string,
    fecha?: string
  ): Observable<any> {
    let params = new HttpParams()
      .set('page', page)
      .set('size', size);

    if (estado) params = params.set('estado', estado);
    if (fecha) {
      // Convertimos la fecha a ISO para el backend
      const inicio = new Date(fecha);
      const fin = new Date(fecha);
      fin.setHours(23, 59, 59, 999);
      params = params.set('inicio', inicio.toISOString());
      params = params.set('fin', fin.toISOString());
    }

    return this.http.get<any>(`${this.apiUrl}/listSession`, { params });
  }

}