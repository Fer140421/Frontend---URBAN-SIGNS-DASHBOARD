import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../../../testing/test-providers';

import { AccesosComponent } from './accesos.component';

describe('AccesosComponent', () => {
  let component: AccesosComponent;
  let fixture: ComponentFixture<AccesosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [...HTTP_TEST_PROVIDERS],
      imports: [AccesosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AccesosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
