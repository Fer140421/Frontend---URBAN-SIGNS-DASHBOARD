import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../../../testing/test-providers';

import { ModificarCotizacionComponent } from './modificar-cotizacion.component';

describe('ModificarCotizacionComponent', () => {
  let component: ModificarCotizacionComponent;
  let fixture: ComponentFixture<ModificarCotizacionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [...HTTP_TEST_PROVIDERS],
      imports: [ModificarCotizacionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModificarCotizacionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
