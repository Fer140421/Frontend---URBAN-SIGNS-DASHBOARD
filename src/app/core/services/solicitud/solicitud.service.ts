import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment'
import { catchError, Observable, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SolicitudService {

  private apiUrl = `${environment.API_URL}/solicitudes`;
  constructor(private http: HttpClient) { }

  registrarSolicitud(solicitud: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/registrar`, solicitud)
      .pipe(
        catchError(error => {
          return throwError(() => new Error('Error al registrar la solicitud.'));
        })
      );
  }
  listarSolicitudes(
    page: number,
    size: number,
    estado: string,
    codSolicitud?: string
  ): Observable<any> {

    let params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('estado', estado);

    if (codSolicitud) {
      params = params.set('codSolicitud', codSolicitud);
    }

    return this.http.get<any>(`${this.apiUrl}/listar`, { params });
  }

  getSolicitudDetalle(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/detalle/${id}`);
  }

  actualizarSolicitud(id: number, request: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/modificar/${id}`, request);
  }

  obtenerDetalle(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/det-mod/${id}`);
  }

  modificarSolicitud(id: number, request: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/modificar/${id}`, request);
  }

  cancelarSolicitud(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/cancelar/${id}`, {});
  }

}