import { TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../testing/test-providers';

import { LoteServiceService } from './lote-service.service';

describe('LoteServiceService', () => {
  let service: LoteServiceService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...HTTP_TEST_PROVIDERS] });
    service = TestBed.inject(LoteServiceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
