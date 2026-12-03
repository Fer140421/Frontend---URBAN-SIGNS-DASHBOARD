import { TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../testing/test-providers';

import { PruebaService } from './prueba.service';

describe('PruebaService', () => {
  let service: PruebaService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...HTTP_TEST_PROVIDERS] });
    service = TestBed.inject(PruebaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
