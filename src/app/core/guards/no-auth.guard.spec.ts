import { TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../testing/test-providers';
import { CanActivateFn } from '@angular/router';

import { noAuthGuard } from './no-auth.guard';

describe('noAuthGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => noAuthGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...HTTP_TEST_PROVIDERS] });
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
