import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../../../testing/test-providers';

import { SolicitudCotizacionComponent } from './solicitud-cotizacion.component';

describe('SolicitudCotizacionComponent', () => {
  let component: SolicitudCotizacionComponent;
  let fixture: ComponentFixture<SolicitudCotizacionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [...HTTP_TEST_PROVIDERS],
      imports: [SolicitudCotizacionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SolicitudCotizacionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
