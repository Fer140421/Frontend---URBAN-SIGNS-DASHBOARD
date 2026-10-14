import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, inject } from '@angular/core';
import { environment } from '../../../../environments/environment';

declare global { interface Window { google?: any; } }

let googleMapsLoader: Promise<any> | null = null;

@Component({
  selector: 'app-google-map-picker',
  standalone: true,
  imports: [CommonModule],
  template: `<div #map class="map-canvas" role="application" aria-label="Mapa para seleccionar ubicación"></div>
    <p *ngIf="error" class="map-error">{{ error }}</p>`,
  styles: [`.map-canvas{display:block;width:100%;height:280px;border-radius:12px;background:#f3f4f6}.map-error{margin:.5rem 0 0;color:#92400e;font-size:.75rem}`]
})
export class GoogleMapPickerComponent implements AfterViewInit, OnChanges {
  private readonly platformId = inject(PLATFORM_ID);
  @ViewChild('map') mapElement!: ElementRef<HTMLDivElement>;
  @Input() latitud: number | null = null;
  @Input() longitud: number | null = null;
  @Output() ubicacionSeleccionada = new EventEmitter<{ latitud: number; longitud: number }>();
  error = '';
  private map: any;
  private marker: any;
  private initialized = false;

  async ngAfterViewInit(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;
    if (!environment.googleMapsApiKey) { this.error = 'Configura una clave restringida de Google Maps para habilitar el mapa. También puedes ingresar las coordenadas manualmente.'; return; }
    try {
      const google = await this.loadGoogleMaps();
      const initial = this.currentPoint();
      this.map = new google.maps.Map(this.mapElement.nativeElement, { center: initial, zoom: this.latitud != null ? 16 : 13, mapTypeControl: false, streetViewControl: false, fullscreenControl: true });
      this.marker = new google.maps.Marker({ map: this.map, ...(this.latitud == null ? {} : { position: initial }), draggable: true, title: 'Ubicación de entrega o instalación' });
      this.map.addListener('click', (event: any) => this.setPoint(event.latLng));
      this.marker.addListener('dragend', (event: any) => this.setPoint(event.latLng));
      this.initialized = true;
    } catch { this.error = 'No se pudo cargar Google Maps. Revisa la clave y las APIs habilitadas.'; }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.initialized && (changes['latitud'] || changes['longitud']) && this.latitud != null && this.longitud != null) {
      const point = this.currentPoint(); this.marker.setPosition(point); this.map.panTo(point);
    }
  }

  private currentPoint(): { lat: number; lng: number } {
    return this.latitud != null && this.longitud != null
      ? { lat: Number(this.latitud), lng: Number(this.longitud) }
      : { lat: -21.5355, lng: -64.7296 };
  }

  private setPoint(position: any): void {
    const point = { lat: position.lat(), lng: position.lng() };
    this.marker.setPosition(point);
    this.ubicacionSeleccionada.emit({ latitud: point.lat, longitud: point.lng });
  }

  private loadGoogleMaps(): Promise<any> {
    if (window.google?.maps) return Promise.resolve(window.google);
    if (!googleMapsLoader) {
      googleMapsLoader = new Promise((resolve, reject) => {
        const existing = document.querySelector<HTMLScriptElement>('script[data-google-maps]');
        if (existing) { existing.addEventListener('load', () => resolve(window.google)); existing.addEventListener('error', reject); return; }
        const script = document.createElement('script');
        script.dataset['googleMaps'] = 'true';
        script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(environment.googleMapsApiKey)}&v=weekly`;
        script.async = true; script.defer = true; script.onload = () => resolve(window.google); script.onerror = reject;
        document.head.appendChild(script);
      });
    }
    return googleMapsLoader;
  }
}
