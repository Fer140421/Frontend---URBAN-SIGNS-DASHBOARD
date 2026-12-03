import { TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../testing/test-providers';

import { SobrantesService } from './sobrantes.service';

describe('SobrantesService', () => {
  let service: SobrantesService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...HTTP_TEST_PROVIDERS] });
    service = TestBed.inject(SobrantesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
