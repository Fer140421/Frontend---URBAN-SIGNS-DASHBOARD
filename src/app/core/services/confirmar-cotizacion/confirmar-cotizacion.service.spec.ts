import { TestBed } from '@angular/core/testing';
import { HTTP_TEST_PROVIDERS } from '../../../../testing/test-providers';

import { ConfirmarCotizacionService } from './confirmar-cotizacion.service';

describe('ConfirmarCotizacionService', () => {
  let service: ConfirmarCotizacionService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...HTTP_TEST_PROVIDERS] });
    service = TestBed.inject(ConfirmarCotizacionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
