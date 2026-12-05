import { Component, input, output } from '@angular/core';
import { formatDayLabel } from '../../../../core/helper/jalali-date';
import { AvailabilitySlotDto } from '../../../../api/service-proxies';

@Component({
  imports: [],
  selector: 'app-schedule-step',
  templateUrl: './schedule-step.component.html',
})
export class ScheduleStepComponent {
  readonly dates = input.required<string[]>();
  readonly selectedDate = input<string | null>(null);
  readonly slots = input.required<AvailabilitySlotDto[]>();
  readonly loading = input(false);
  readonly selectedSlot = input<AvailabilitySlotDto | null>(null);

  readonly dateChosen = output<string>();
  readonly slotChosen = output<AvailabilitySlotDto>();
  readonly back = output<void>();

  protected readonly dayLabel = formatDayLabel;
}
