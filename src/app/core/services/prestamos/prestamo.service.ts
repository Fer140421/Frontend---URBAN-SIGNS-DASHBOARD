import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment'

@Injectable({
  providedIn: 'root'
})
export class PrestamoService {

  private apiUrl = `${environment.API_URL}/prestamos`;
  constructor(private http: HttpClient) { }

  registrarPrestamo(dto: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/registrar`, dto, { withCredentials: true });
  }

  listPrestamos(
    estado?: string,
    tipoPrestamo?: string,
    page: number = 0,
    size: number = 10
  ): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (estado) {
      params = params.set('estado', estado);
    }

    if (tipoPrestamo) {
      params = params.set('tipoPrestamo', tipoPrestamo);
    }

    return this.http.get<any>(`${this.apiUrl}/listPrestamos`, {
      params,
      withCredentials: true
    });
  }

  modificarPrestamo(idPrestamo: number, dto: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/modificar/${idPrestamo}`, dto, { withCredentials: true });
  }

  registrarDevolucion(idPrestamo: number, observacion: string): Observable<any> {
    const params = new HttpParams().set('observacion', observacion);
    return this.http.put<any>(`${this.apiUrl}/devolucion/${idPrestamo}`, null, { params, withCredentials: true });
  }
}
