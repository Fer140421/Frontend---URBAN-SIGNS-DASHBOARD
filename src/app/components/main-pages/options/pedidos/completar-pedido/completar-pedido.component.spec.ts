import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../../../testing/test-providers';

import { CompletarPedidoComponent } from './completar-pedido.component';

describe('CompletarPedidoComponent', () => {
  let component: CompletarPedidoComponent;
  let fixture: ComponentFixture<CompletarPedidoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [...HTTP_TEST_PROVIDERS],
      imports: [CompletarPedidoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompletarPedidoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
