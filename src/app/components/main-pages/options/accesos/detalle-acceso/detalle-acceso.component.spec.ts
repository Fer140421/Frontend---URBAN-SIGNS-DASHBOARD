import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../../../testing/test-providers';

import { DetalleAccesoComponent } from './detalle-acceso.component';

describe('DetalleAccesoComponent', () => {
  let component: DetalleAccesoComponent;
  let fixture: ComponentFixture<DetalleAccesoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [...HTTP_TEST_PROVIDERS],
      imports: [DetalleAccesoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DetalleAccesoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
