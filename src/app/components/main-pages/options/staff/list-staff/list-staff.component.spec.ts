import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../../../testing/test-providers';

import { ListStaffComponent } from './list-staff.component';

describe('ListStaffComponent', () => {
  let component: ListStaffComponent;
  let fixture: ComponentFixture<ListStaffComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [...HTTP_TEST_PROVIDERS],
      imports: [ListStaffComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListStaffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
