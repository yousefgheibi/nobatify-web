import { Component, computed, inject, signal } from '@angular/core';
import { BookingsControllerService, BookingViewDto } from '../../api/service-proxies';
import { BOOKING_STATUS_LABELS, formatToman } from '../../core/helper/format';
import { formatTehranDateTime } from '../../core/helper/jalali-date';
import { ActivatedRoute } from '@angular/router';

@Component({
  imports: [],
  selector: 'app-track',
  templateUrl: './track.component.html',
  providers: [BookingsControllerService],
})
export class TrackComponent {
  private readonly api = inject(BookingsControllerService);

  protected readonly booking = signal<BookingViewDto | null>(null);
  protected readonly notFound = signal(false);
  protected readonly toman = formatToman;
  protected readonly dateTime = formatTehranDateTime;

  protected readonly label = computed(() => BOOKING_STATUS_LABELS[this.booking()!.status]);

  constructor() {
    const code = inject(ActivatedRoute).snapshot.paramMap.get('code') ?? '';
    this.api.track(code).subscribe({
      next: (b) => this.booking.set(b),
      error: () => this.notFound.set(true),
    });
  }
}
