import { TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../testing/test-providers';

import { UsuariosRolesService } from './usuarios-roles.service';

describe('UsuariosRolesService', () => {
  let service: UsuariosRolesService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...HTTP_TEST_PROVIDERS] });
    service = TestBed.inject(UsuariosRolesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
