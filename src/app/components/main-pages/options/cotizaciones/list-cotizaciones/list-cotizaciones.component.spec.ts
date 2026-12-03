import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../../../testing/test-providers';

import { ListCotizacionesComponent } from './list-cotizaciones.component';

describe('ListCotizacionesComponent', () => {
  let component: ListCotizacionesComponent;
  let fixture: ComponentFixture<ListCotizacionesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [...HTTP_TEST_PROVIDERS],
      imports: [ListCotizacionesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListCotizacionesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
