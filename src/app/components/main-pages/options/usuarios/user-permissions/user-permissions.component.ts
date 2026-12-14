import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { Permission, UserPermissions } from '../../../../../core/models/permissions/permission.model';
import { UsuarioEmpleadoDTO } from '../../../../../core/models/employee/usuarioEmpleado.model';
import { EmployeeService } from '../../../../../core/services/employee/employee.service';
import { NotificationService } from '../../../../../core/services/notification/notification.service';
import { RolePermissionsService } from '../../../../../core/services/role-permissions/role-permissions.service';
import { LoadingComponent } from '../../../../../shared/loading/loading/loading.component';

/**
 * Permisos de cada usuario. El rol (Oficina o Taller) define a qué sistema
 * entra; aquí se decide qué puede hacer cada persona. Dos usuarios con el
 * mismo rol pueden tener permisos distintos.
 */
@Component({
  selector: 'app-user-permissions',
  standalone: true,
  imports: [CommonModule, FormsModule, LoadingComponent],
  templateUrl: './user-permissions.component.html',
  styleUrl: '../../role-permissions/role-permissions/role-permissions.component.css'
})
export class UserPermissionsComponent implements OnInit {
  private readonly employeeService = inject(EmployeeService);
  private readonly permissionsService = inject(RolePermissionsService);
  private readonly notificationService = inject(NotificationService);
  private readonly route = inject(ActivatedRoute);

  users: UsuarioEmpleadoDTO[] = [];
  permissionsByModule: { module: string; permissions: Permission[] }[] = [];
  selectedUserId: number | null = null;
  detail: UserPermissions | null = null;
  selected = new Set<string>();
  saved = new Set<string>();
  userSearchTerm = '';
  permissionSearchTerm = '';
  isInitialLoading = true;
  isUserLoading = false;
  isSaving = false;
  errorMessage = '';
  showConfirmation: 'guardar' | 'restablecer' | null = null;

  ngOnInit(): void { this.loadInitialData(); }

  loadInitialData(): void {
    this.isInitialLoading = true;
    this.errorMessage = '';
    forkJoin({
      users: this.employeeService.getEmployeeList(0, 200, '', true),
      permissions: this.permissionsService.getPermissions()
    }).pipe(finalize(() => this.isInitialLoading = false))
      .subscribe({
        next: ({ users, permissions }) => {
          this.users = users?.content ?? [];
          this.permissionsByModule = this.groupByModule(permissions);
          const preseleccion = Number(this.route.snapshot.queryParamMap.get('usuario'));
          if (preseleccion) this.selectUser(preseleccion);
        },
        error: () => this.errorMessage = 'No se pudieron cargar los usuarios y permisos. Intente nuevamente.'
      });
  }

  selectUser(idUser: number): void {
    if (this.selectedUserId === idUser && this.detail) return;
    this.selectedUserId = idUser;
    this.detail = null;
    this.showConfirmation = null;
    this.errorMessage = '';
    this.isUserLoading = true;
    this.permissionsService.getUserPermissions(idUser)
      .pipe(finalize(() => this.isUserLoading = false))
      .subscribe({
        next: detail => this.applyDetail(detail),
        error: error => this.errorMessage = error?.error?.message
          || 'No se pudieron consultar los permisos de este usuario.'
      });
  }

  get filteredUsers(): UsuarioEmpleadoDTO[] {
    const search = this.userSearchTerm.trim().toLowerCase();
    return !search ? this.users : this.users.filter(u =>
      `${u.nombreCompleto} ${u.usuario}`.toLowerCase().includes(search));
  }

  get filteredPermissionGroups(): { module: string; permissions: Permission[] }[] {
    const search = this.permissionSearchTerm.trim().toLowerCase();
    if (!search) return this.permissionsByModule;
    return this.permissionsByModule
      .map(group => ({
        module: group.module,
        permissions: group.permissions.filter(p =>
          [p.nombre, p.codigo, p.accion, p.modulo].some(v => v.toLowerCase().includes(search)))
      }))
      .filter(group => group.permissions.length > 0);
  }

  get editable(): boolean { return !!this.detail?.editable; }

  get hasChanges(): boolean {
    return this.selected.size !== this.saved.size || [...this.selected].some(c => !this.saved.has(c));
  }

  /** Permisos que difieren de la plantilla del rol (para resaltarlos). */
  isCustom(codigo: string): boolean {
    const enPlantilla = this.detail?.plantillaRol.includes(codigo) ?? false;
    return enPlantilla !== this.selected.has(codigo);
  }

  isSelected(codigo: string): boolean { return this.selected.has(codigo); }

  toggle(codigo: string, checked: boolean): void {
    if (!this.editable) return;
    checked ? this.selected.add(codigo) : this.selected.delete(codigo);
  }

  toggleModule(group: { permissions: Permission[] }, checked: boolean): void {
    if (!this.editable) return;
    group.permissions.forEach(p => checked ? this.selected.add(p.codigo) : this.selected.delete(p.codigo));
  }

  moduleFullySelected(group: { permissions: Permission[] }): boolean {
    return group.permissions.every(p => this.selected.has(p.codigo));
  }

  cancelChanges(): void {
    this.showConfirmation = null;
    this.selected = new Set(this.saved);
  }

  confirm(): void {
    if (this.selectedUserId === null || this.isSaving) return;
    const idUser = this.selectedUserId;
    const accion = this.showConfirmation === 'restablecer'
      ? this.permissionsService.resetUserPermissions(idUser)
      : this.permissionsService.updateUserPermissions(idUser, [...this.selected]);
    this.isSaving = true;
    accion.pipe(finalize(() => { this.isSaving = false; this.showConfirmation = null; }))
      .subscribe({
        next: res => {
          this.selected = new Set(res.permisos);
          this.saved = new Set(res.permisos);
          this.notificationService.success(res.message || 'Permisos actualizados.');
        },
        error: error => {
          this.errorMessage = error?.error?.message || 'No se pudieron guardar los permisos.';
          this.notificationService.error(this.errorMessage);
        }
      });
  }

  get selectedUserName(): string {
    return this.users.find(u => u.idUsuario === this.selectedUserId)?.nombreCompleto
      ?? this.detail?.usuario ?? '';
  }

  rolLegible(rol: string): string {
    const r = rol.replace('ROLE_', '').toUpperCase();
    return r === 'OFICINA' ? 'Oficina' : r === 'TALLER' ? 'Taller' : rol;
  }

  private applyDetail(detail: UserPermissions): void {
    this.detail = detail;
    this.selected = new Set(detail.permisos);
    this.saved = new Set(detail.permisos);
  }

  private groupByModule(permissions: Permission[]): { module: string; permissions: Permission[] }[] {
    const grouped = permissions.reduce((result, p) => {
      (result[p.modulo || 'SIN MÓDULO'] ??= []).push(p);
      return result;
    }, {} as Record<string, Permission[]>);
    return Object.keys(grouped).sort().map(module => ({
      module,
      permissions: grouped[module].sort((a, b) => a.nombre.localeCompare(b.nombre))
    }));
  }
}
