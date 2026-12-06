import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatTehranDateTime } from '../../../../core/helper/jalali-date';
import { BookingViewDto } from '../../../../api/service-proxies';
import { BOOKING_STATUS_LABELS } from '../../../../core/helper/format';

@Component({
  imports: [RouterLink],
  selector: 'app-done-step',
  templateUrl: './done-step.component.html',
})
export class DoneStepComponent { 
  readonly booking = input.required<BookingViewDto>();
  protected readonly dateTime = formatTehranDateTime;
  protected readonly label = computed(() => BOOKING_STATUS_LABELS[this.booking().status]);
}
