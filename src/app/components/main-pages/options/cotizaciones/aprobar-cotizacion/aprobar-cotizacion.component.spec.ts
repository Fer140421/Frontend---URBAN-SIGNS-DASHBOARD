import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../../../testing/test-providers';

import { AprobarCotizacionComponent } from './aprobar-cotizacion.component';

describe('AprobarCotizacionComponent', () => {
  let component: AprobarCotizacionComponent;
  let fixture: ComponentFixture<AprobarCotizacionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [...HTTP_TEST_PROVIDERS],
      imports: [AprobarCotizacionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AprobarCotizacionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
