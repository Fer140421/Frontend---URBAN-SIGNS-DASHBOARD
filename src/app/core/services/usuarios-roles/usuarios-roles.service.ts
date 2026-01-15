import { inject, Injectable } from '@angular/core';
import { UserRolesUpdateDTO } from '../../models/UsuarioRoles/usuarioRoles.model';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment'
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class UsuariosRolesService {
  private http = inject(HttpClient)

  private apiUrl = `${environment.API_URL}/user_roles`;

  updateUserRoles(idUser: number, dto: UserRolesUpdateDTO): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/add/${idUser}`, dto);
  }
}
