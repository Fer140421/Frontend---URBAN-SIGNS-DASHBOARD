import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { LoginService } from '../../core/services/login/login.service';
import { HTTP_TEST_PROVIDERS } from '../../../testing/test-providers';
import { HasRoleDirective } from './has-role.directive';

@Component({
  standalone: true,
  imports: [HasRoleDirective],
  template: '<div *hasRole="\'OFICINA\'"></div>'
})
class HostComponent {}

describe('HasRoleDirective', () => {
  let fixture: ComponentFixture<HostComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ...HTTP_TEST_PROVIDERS,
        { provide: LoginService, useValue: { authState: of(null), hasAnyRole: () => true } }
      ]
    });
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
  });

  it('should render in an injection context', () => {
    expect(fixture.nativeElement.querySelector('div')).toBeTruthy();
  });
});
