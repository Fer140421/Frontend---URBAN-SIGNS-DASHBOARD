import { TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../testing/test-providers';

import { TrabajosService } from './trabajos.service';

describe('TrabajosService', () => {
  let service: TrabajosService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...HTTP_TEST_PROVIDERS] });
    service = TestBed.inject(TrabajosService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
