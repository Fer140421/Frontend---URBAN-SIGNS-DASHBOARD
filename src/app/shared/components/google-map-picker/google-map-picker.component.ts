import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges, ViewChild, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import type * as L from 'leaflet';

@Component({
  selector: 'app-google-map-picker',
  standalone: true,
  imports: [CommonModule],
  template: `<div #map class="map-canvas" role="application" aria-label="Mapa para seleccionar ubicacion"></div>
    <p *ngIf="error" class="map-error">{{ error }}</p>`,
  styles: [`.map-canvas{display:block;width:100%;height:280px;border-radius:12px;background:#f3f4f6}.map-error{margin:.5rem 0 0;color:#92400e;font-size:.75rem}`]
})
export class GoogleMapPickerComponent implements AfterViewInit, OnChanges, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  @ViewChild('map') mapElement!: ElementRef<HTMLDivElement>;
  @Input() latitud: number | null = null;
  @Input() longitud: number | null = null;
  @Output() ubicacionSeleccionada = new EventEmitter<{ latitud: number; longitud: number }>();

  error = '';
  private map?: L.Map;
  private marker?: L.Marker;
  private leaflet?: typeof import('leaflet');
  private initialized = false;

  async ngAfterViewInit(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;

    // Leaflet se publica como CommonJS/UMD: en el build de producción el import
    // dinámico entrega las funciones dentro de `default`, en desarrollo no.
    const leafletModule = await import('leaflet');
    const L = ((leafletModule as unknown as { default?: typeof import('leaflet') }).default
      ?? leafletModule) as typeof import('leaflet');
    this.leaflet = L;
    const point = this.currentPoint();
    this.map = L.map(this.mapElement.nativeElement, {
      zoomControl: true,
      scrollWheelZoom: true
    }).setView(point, this.hasCoordinates() ? 16 : 13);

    const tiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    tiles.on('tileerror', () => {
      this.error = 'No se pudo cargar el mapa. Puedes ingresar las coordenadas manualmente.';
    });
    this.map.on('click', (event: L.LeafletMouseEvent) => this.setPoint(event.latlng));

    if (this.hasCoordinates()) this.createMarker(point);
    this.initialized = true;
    setTimeout(() => this.map?.invalidateSize(), 0);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.initialized || (!changes['latitud'] && !changes['longitud'])) return;

    if (!this.hasCoordinates()) {
      this.marker?.remove();
      this.marker = undefined;
      return;
    }

    const point = this.currentPoint();
    if (this.marker) this.marker.setLatLng(point);
    else this.createMarker(point);
    this.map?.panTo(point);
  }

  ngOnDestroy(): void {
    this.map?.remove();
    this.map = undefined;
    this.marker = undefined;
  }

  private hasCoordinates(): boolean {
    return this.latitud != null && this.longitud != null
      && Number.isFinite(Number(this.latitud)) && Number.isFinite(Number(this.longitud));
  }

  private currentPoint(): L.LatLngExpression {
    return this.hasCoordinates()
      ? [Number(this.latitud), Number(this.longitud)]
      : [-21.5355, -64.7296];
  }

  private createMarker(point: L.LatLngExpression): void {
    const L = this.leaflet;
    if (!L || !this.map) return;
    const icon = L.divIcon({
      className: '',
      html: '<span style="display:block;width:24px;height:24px;background:#f59e0b;border:3px solid #fff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 1px 5px #0008"></span>',
      iconSize: [30, 30],
      iconAnchor: [15, 25]
    });
    this.marker = L.marker(point, { draggable: true, icon, title: 'Destino de entrega o instalacion' }).addTo(this.map);
    this.marker.on('dragend', () => {
      const position = this.marker?.getLatLng();
      if (position) this.emitPoint(position);
    });
  }

  private setPoint(position: L.LatLng): void {
    if (this.marker) this.marker.setLatLng(position);
    else this.createMarker(position);
    this.emitPoint(position);
    this.error = '';
  }

  private emitPoint(position: L.LatLng): void {
    this.ubicacionSeleccionada.emit({ latitud: position.lat, longitud: position.lng });
  }
}
