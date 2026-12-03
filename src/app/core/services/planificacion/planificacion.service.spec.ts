import { TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../testing/test-providers';

import { PlanificacionService } from './planificacion.service';

describe('PlanificacionService', () => {
  let service: PlanificacionService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...HTTP_TEST_PROVIDERS] });
    service = TestBed.inject(PlanificacionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
