import { TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../testing/test-providers';

import { MaterialProduccionService } from './material-produccion.service';

describe('MaterialProduccionService', () => {
  let service: MaterialProduccionService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...HTTP_TEST_PROVIDERS] });
    service = TestBed.inject(MaterialProduccionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
