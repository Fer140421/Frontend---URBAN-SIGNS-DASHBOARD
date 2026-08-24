import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

export type ActionButtonVariant = 'neutral' | 'primary' | 'warning' | 'danger' | 'success';

@Component({
  selector: 'app-action-icon-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './action-icon-button.component.html',
  styleUrl: './action-icon-button.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ActionIconButtonComponent {
  @Input({ required: true }) label = '';
  @Input({ required: true }) icon = '';
  @Input() variant: ActionButtonVariant = 'neutral';
  @Input() disabled = false;
  @Output() readonly action = new EventEmitter<MouseEvent>();
}
