import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../../../testing/test-providers';

import { ListInventoryMaterialsComponent } from './list-inventory-materials.component';

describe('ListInventoryMaterialsComponent', () => {
  let component: ListInventoryMaterialsComponent;
  let fixture: ComponentFixture<ListInventoryMaterialsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [...HTTP_TEST_PROVIDERS],
      imports: [ListInventoryMaterialsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListInventoryMaterialsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
