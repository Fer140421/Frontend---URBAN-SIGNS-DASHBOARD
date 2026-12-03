import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../../../testing/test-providers';

import { RegistroPrestamoComponent } from './registro-prestamo.component';

describe('RegistroPrestamoComponent', () => {
  let component: RegistroPrestamoComponent;
  let fixture: ComponentFixture<RegistroPrestamoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [...HTTP_TEST_PROVIDERS],
      imports: [RegistroPrestamoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegistroPrestamoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
