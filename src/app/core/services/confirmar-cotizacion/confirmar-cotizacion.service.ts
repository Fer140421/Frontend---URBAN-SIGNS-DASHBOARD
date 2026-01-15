import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ConfirmarCotizacionService {
  private apiUrl = `${environment.API_URL}/material-produccion`;


  constructor(private http: HttpClient) { }

  confirmarYEnviarProduccion(datos: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/confirmar`, datos);
  }

  guardarBorrador(datos: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/borrador`, datos);
  }

  obtenerOrdenProduccion(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/orden/${id}`);
  }
}
