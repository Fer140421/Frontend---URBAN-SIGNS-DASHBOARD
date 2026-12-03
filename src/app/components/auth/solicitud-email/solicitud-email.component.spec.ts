import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../testing/test-providers';

import { SolicitudEmailComponent } from './solicitud-email.component';

describe('SolicitudEmailComponent', () => {
  let component: SolicitudEmailComponent;
  let fixture: ComponentFixture<SolicitudEmailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [...HTTP_TEST_PROVIDERS],
      imports: [SolicitudEmailComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SolicitudEmailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
