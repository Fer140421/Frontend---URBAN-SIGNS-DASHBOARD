import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../../../testing/test-providers';

import { VerDetallesComponent } from './ver-detalles.component';

describe('VerDetallesComponent', () => {
  let component: VerDetallesComponent;
  let fixture: ComponentFixture<VerDetallesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [...HTTP_TEST_PROVIDERS],
      imports: [VerDetallesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VerDetallesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
