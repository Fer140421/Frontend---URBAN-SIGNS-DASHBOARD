import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ListSuppliersComponent } from './options/suppliers/list-suppliers/list-suppliers.component';
import { RegisterSuppliersComponent } from './options/suppliers/register-suppliers/register-suppliers.component';
import { ListClientsComponent } from './options/clients/list-clients/list-clients.component';
import { ListInventoryMaterialsComponent } from './options/inventory-materials/list-inventory-materials/list-inventory-materials.component';
import { ListInventoryProductionComponent } from './options/inventory-production/list-inventory-production/list-inventory-production.component';
import { ListStaffComponent } from './options/staff/list-staff/list-staff.component';
import { RegisterStaffComponent } from './options/staff/register-staff/register-staff.component';
import { RegisterInventoryProductionComponent } from './options/inventory-production/register-inventory-production/register-inventory-production.component';
import { RegisterInventoryMaterialsComponent } from './options/inventory-materials/register-inventory-materials/register-inventory-materials.component';
import { RegisterClientsComponent } from './options/clients/register-clients/register-clients.component';
import { WelcomeComponent } from './options/welcome/welcome/welcome.component';
import { CategorysComponent } from './options/categorys/categorys.component';
import { ListPrestamosComponent } from './options/prestamos/list-prestamos/list-prestamos.component';
import { RegistroPrestamoComponent } from './options/prestamos/registro-prestamo/registro-prestamo.component';
import { ListSolicitudesComponent } from './options/solicitud-cotizacion/list-solicitudes/list-solicitudes.component';
import { RegistrarCotizacionComponent } from './options/solicitud-cotizacion/registrar-cotizacion/registrar-cotizacion.component';
import { ListComprasComponent } from './options/compras/list-compras/list-compras.component';
import { RegistrarCompraComponent } from './options/compras/registrar-compra/registrar-compra.component';
import { ListStockComponent } from './options/stock/list-stock/list-stock.component';
import { RolesComponent } from './options/roles/roles/roles.component';
import { UnidadesComponent } from './options/unidades/unidades/unidades.component';
import { TrabajosComponent } from './options/trabajos/trabajos/trabajos.component';
import { SolicitudCotizacionComponent } from './options/solicitud-cotizacion/solicitud-cotizacion/solicitud-cotizacion.component';
import { AprobarCotizacionComponent } from './options/cotizaciones/aprobar-cotizacion/aprobar-cotizacion.component';
import { SeguimientoComponent } from './options/Seguimiento-trabajos/seguimiento/seguimiento.component';
import { ModificarSolicitudComponent } from './options/solicitud-cotizacion/modificar-solicitud/modificar-solicitud.component';
import { ListUsuariosComponent } from './options/usuarios/list-usuarios/list-usuarios.component';
import { ListCotizacionesComponent } from './options/cotizaciones/list-cotizaciones/list-cotizaciones.component';
import { PedidosComponent } from './options/pedidos/pedidos/pedidos.component';
import { PerfilComponent } from './options/perfil/perfil/perfil.component';
import { AyudaComponent } from './options/ayuda/ayuda/ayuda.component';
import { AccesosComponent } from './options/accesos/accesos/accesos.component';
import { OrdenTrabajoComponent } from './options/orden-trabajo/orden-trabajo/orden-trabajo.component';
import { EmisionOrdenImpresionComponent } from './options/orden-impresion/emision-orden-impresion/emision-orden-impresion.component';
import { RecepcionOrdenImpresionComponent } from './options/orden-impresion/recepcion-orden-impresion/recepcion-orden-impresion.component';
import { RegistrarOrdenImpresionComponent } from './options/orden-impresion/emision-orden-impresion/registrar-orden-impresion/registrar-orden-impresion.component';
import { VerDetallesComponent } from './options/pedidos/ver-detalles/ver-detalles.component';
import { ModificarOrdenImpresionComponent } from './options/orden-impresion/emision-orden-impresion/modificar-orden-impresion/modificar-orden-impresion.component';
import { FacturacionComponent } from './options/facturacion/facturacion/facturacion.component';
import { ListFacturacionesComponent } from './options/facturacion/list-facturaciones/list-facturaciones.component';
import { CompletarPedidoComponent } from './options/pedidos/completar-pedido/completar-pedido.component';
import { DashboardComponent } from './options/reportes/dashboard/dashboard.component';
import { RegistrarSobranteComponent } from './options/sobrantes/registrar-sobrante/registrar-sobrante.component';
const routes: Routes = [
  {
    path: '',
    redirectTo: 'welcome',
    pathMatch: 'full'
  },
  {
    path: 'welcome',
    component: WelcomeComponent
  },
  {
    path: 'list-staff',
    component: ListStaffComponent
  },
  {
    path: 'register-staff',
    component: RegisterStaffComponent
  },
  {
    path: 'list-users',
    component: ListUsuariosComponent
  },
  {
    path: 'roles',
    component: RolesComponent
  },
  {
    path: 'list-suppliers',
    component: ListSuppliersComponent
  },
  {
    path: 'register-suppliers',
    component: RegisterSuppliersComponent
  },
  {
    path: 'list-compras',
    component: ListComprasComponent
  },
  {
    path: 'list-trabajos',
    component: TrabajosComponent
  },
  {
    path: 'registrar-compras',
    component: RegistrarCompraComponent
  },
  {
    path: 'list-category',
    component: CategorysComponent
  },
  {
    path: 'list-inventory-production',
    component: ListInventoryProductionComponent
  },
  {
    path: 'register-inventory-production',
    component: RegisterInventoryProductionComponent
  },
  {
    path: 'list-inventory-materials',
    component: ListInventoryMaterialsComponent
  },
  {
    path: 'list-stock',
    component: ListStockComponent
  },
  {
    path: 'register-inventory-materials',
    component: RegisterInventoryMaterialsComponent
  },
  {
    path: 'list-prestamos',
    component: ListPrestamosComponent
  },
  {
    path: 'register-prestamo',
    component: RegistroPrestamoComponent
  },
  {
    path: 'list-solicitudes',
    component: ListSolicitudesComponent
  },
  {
    path: 'list-cotizaciones',
    component: ListCotizacionesComponent
  },
  {
    path: 'registrar-cotizacion/:id',
    component: RegistrarCotizacionComponent
  },
  {
    path: 'confirmar-cotizacion/:id',
    component: AprobarCotizacionComponent
  },
  {
    path: 'solicitud-cotizacion',
    component: SolicitudCotizacionComponent
  },
  {
    path: 'modificar-solicitud',
    component: ModificarSolicitudComponent
  },
  {
    path: 'seguimiento',
    component: SeguimientoComponent
  },
  {
    path: 'list-clients',
    component: ListClientsComponent
  },
  {
    path: 'register-clients',
    component: RegisterClientsComponent
  },
  {
    path: 'list-unidades',
    component: UnidadesComponent
  },
  {
    path: 'list-pedidos',
    component: PedidosComponent
  },
  {
    path: 'list-ordenes-trabajo',
    component: OrdenTrabajoComponent
  },
  {
    path: 'emision-ordenes-impresion',
    component: EmisionOrdenImpresionComponent
  },
  {
    path: 'modificar-orden-impresion',
    component: ModificarOrdenImpresionComponent
  },
  {
    path: 'recepcion-ordenes-impresion',
    component: RecepcionOrdenImpresionComponent
  },
  {
    path: 'registrar-ordenes-impresion',
    component: RegistrarOrdenImpresionComponent
  },
  {
    path: 'ver-detalles-pedido',
    component: VerDetallesComponent
  },
  {
    path: 'list-facturacion',
    component: ListFacturacionesComponent
  },
  {
    path: 'registrar-facturacion',
    component: FacturacionComponent
  },
  {
    path: 'completar-pedido',
    component: CompletarPedidoComponent
  },
  {
    path: 'registrar-residuos-reutilizables',
    component: RegistrarSobranteComponent
  },
  {
    path: 'perfil',
    component: PerfilComponent
  },
  {
    path: 'ayuda',
    component: AyudaComponent
  },
  {
    path: 'accesos',
    component: AccesosComponent
  },
  {
    path: 'dashboard',
    component: DashboardComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MainPagesRoutingModule { }
