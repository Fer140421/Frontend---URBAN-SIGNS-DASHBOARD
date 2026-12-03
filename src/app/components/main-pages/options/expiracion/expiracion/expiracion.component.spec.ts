import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../../../testing/test-providers';

import { ExpiracionComponent } from './expiracion.component';

describe('ExpiracionComponent', () => {
  let component: ExpiracionComponent;
  let fixture: ComponentFixture<ExpiracionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [...HTTP_TEST_PROVIDERS],
      imports: [ExpiracionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExpiracionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
