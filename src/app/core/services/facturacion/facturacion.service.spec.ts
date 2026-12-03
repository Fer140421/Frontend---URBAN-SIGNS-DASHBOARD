import { TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../testing/test-providers';

import { FacturacionService } from './facturacion.service';

describe('FacturacionService', () => {
  let service: FacturacionService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...HTTP_TEST_PROVIDERS] });
    service = TestBed.inject(FacturacionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
