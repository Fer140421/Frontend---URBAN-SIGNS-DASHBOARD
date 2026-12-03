import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../../../testing/test-providers';

import { ListSolicitudesComponent } from './list-solicitudes.component';

describe('ListCotizacionComponent', () => {
  let component: ListSolicitudesComponent;
  let fixture: ComponentFixture<ListSolicitudesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [...HTTP_TEST_PROVIDERS],
      imports: [ListSolicitudesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListSolicitudesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
