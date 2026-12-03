import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../../../testing/test-providers';

import { RegistrarCotizacionComponent } from './registrar-cotizacion.component';

describe('RegistrarCotizacionComponent', () => {
  let component: RegistrarCotizacionComponent;
  let fixture: ComponentFixture<RegistrarCotizacionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [...HTTP_TEST_PROVIDERS],
      imports: [RegistrarCotizacionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegistrarCotizacionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
