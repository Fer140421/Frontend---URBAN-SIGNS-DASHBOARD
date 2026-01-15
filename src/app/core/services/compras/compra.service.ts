import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface DetalleCompraDTO {
  idMaterial: number;
  cantidad: number;
  precioUnitario: number;
  precioVenta?: number;
}

export interface CompraRequestDTO {
  idProveedor: number;
  detalles: DetalleCompraDTO[];
}

export interface CompraResponse {
  idCompra: number;
  proveedor: any;
  fecha: string;
  estado: string;
  total: number;
  detalles: DetalleCompraDTO[];
}

@Injectable({
  providedIn: 'root'
})
export class CompraService {

  private apiUrl = `${environment.API_URL}/compras`;

  constructor(private http: HttpClient) { }

  listarCompras(
    estado?: string,
    idCompra?: number,
    idProveedor?: number,
    page: number = 0,
    size: number = 10
  ): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (estado) params = params.set('estado', estado);
    if (idCompra) params = params.set('idCompra', idCompra.toString());
    if (idProveedor) params = params.set('idProveedor', idProveedor.toString());

    return this.http.get<any>(`${this.apiUrl}/listar`, { params, withCredentials: true });
  }
  // Crear compra
  crearCompra(compra: any): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/crear`, compra, { withCredentials: true });
  }

  confirmarCompra(idCompra: number, confirmarDTO: any): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/confirmar/${idCompra}`, confirmarDTO, {
      withCredentials: true
    });
  }


  eliminarDetalle(idDetalle: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/detalle/${idDetalle}`);
  }

  cancelarCompra(id: number): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/cancelar/${id}`, {});
  }

  modificarCompra(idCompra: number, compra: any): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/modificar/${idCompra}`, compra);
  }

} 