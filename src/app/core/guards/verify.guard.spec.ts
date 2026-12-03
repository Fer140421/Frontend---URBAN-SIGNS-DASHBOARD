import { TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../testing/test-providers';
import { CanActivateFn } from '@angular/router';

import { verifyGuard } from './verify.guard';

describe('verifyGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => verifyGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...HTTP_TEST_PROVIDERS] });
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
