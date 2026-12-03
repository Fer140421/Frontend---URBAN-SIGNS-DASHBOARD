import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../testing/test-providers';

import { NewContraseniaComponent } from './new-contrasenia.component';

describe('NewContraseniaComponent', () => {
  let component: NewContraseniaComponent;
  let fixture: ComponentFixture<NewContraseniaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [...HTTP_TEST_PROVIDERS],
      imports: [NewContraseniaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NewContraseniaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
