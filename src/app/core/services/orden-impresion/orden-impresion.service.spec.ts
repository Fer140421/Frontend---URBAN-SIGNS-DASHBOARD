import { TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../testing/test-providers';

import { OrdenImpresionService } from './orden-impresion.service';

describe('OrdenImpresionService', () => {
  let service: OrdenImpresionService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...HTTP_TEST_PROVIDERS] });
    service = TestBed.inject(OrdenImpresionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
