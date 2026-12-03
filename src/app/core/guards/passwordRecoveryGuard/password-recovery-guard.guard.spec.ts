import { TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../testing/test-providers';
import { CanActivateFn } from '@angular/router';

import { passwordRecoveryGuard } from './password-recovery-guard.guard';

describe('passwordRecoveryGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => passwordRecoveryGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...HTTP_TEST_PROVIDERS] });
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
