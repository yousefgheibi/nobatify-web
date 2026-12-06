import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AvailabilitySlotDto, BookingRequestDto, BookingsControllerService, BookingViewDto, BusinessControllerService, PublicBusinessResponseDto, PublicServiceDto } from '../../api/service-proxies';
import { ServiceStepComponent } from './components/service-step/service-step.component';
import { ScheduleStepComponent } from './components/schedule-step/schedule-step.component';
import { addDays, iranianWeekday, tehranToday } from '../../core/helper/jalali-date';
import { BOOKING_WINDOW_DAYS } from '../../shared/global.config';
import { DetailsStepComponent } from './components/details-step/details-step.component';
import { DoneStepComponent } from './components/done-step/done-step.component';

type Step = 'service' | 'schedule' | 'details' | 'done';

@Component({
  imports: [ServiceStepComponent, ScheduleStepComponent, DetailsStepComponent, DoneStepComponent],
  selector: 'app-booking',
  styleUrl: './booking.component.scss',
  templateUrl: './booking.component.html',
  providers: [BusinessControllerService, BookingsControllerService]
})
export class BookingComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly businessApi = inject(BusinessControllerService);
  private readonly bookingApi = inject(BookingsControllerService);

  private readonly slug = this.route.snapshot.paramMap.get('slug') ?? '';

  protected readonly business = signal<PublicBusinessResponseDto | null>(null);
  protected readonly notFound = signal(false);
  protected readonly step = signal<Step>('service');

  protected readonly service = signal<PublicServiceDto | null>(null);
  protected readonly date = signal<string | null>(null);
  protected readonly slots = signal<AvailabilitySlotDto[]>([]);
  protected readonly slotsLoading = signal(false);
  protected readonly slot = signal<AvailabilitySlotDto | null>(null);
  protected readonly submitting = signal(false);
  protected readonly booked = signal<BookingViewDto | null>(null);

  constructor() {
    this.businessApi.getPublicBusiness(this.slug).subscribe({
      next: (b) => this.business.set(b),
      error: () => this.notFound.set(true),
    });
  }

  protected pickService(s: PublicServiceDto): void {
    this.service.set(s);
    this.date.set(null);
    this.slots.set([]);
    this.slot.set(null);
    this.step.set('schedule');
  }

  protected pickDate(iso: string): void {
    this.date.set(iso);
    this.slot.set(null);
    this.loadSlots();
  }

  protected pickSlot(s: any): void {
    this.slot.set(s);
    this.step.set('details');
  }

  protected back(): void {
    const order: Step[] = ['service', 'schedule', 'details'];
    const i = order.indexOf(this.step());
    if (i > 0) this.step.set(order[i - 1]);
  }

  protected readonly openDates = computed(() => {
    const hours = this.business()?.hours ?? [];
    const dates: string[] = [];
    const today = tehranToday();
    for (let i = 0; i < BOOKING_WINDOW_DAYS; i++) {
      const iso = addDays(today, i);
      const day = hours.find((h) => h.weekday === iranianWeekday(iso));
      if (day?.isOpen) dates.push(iso);
    }
    return dates;
  });

  private loadSlots(): void {
    const s = this.service();
    const d = this.date();
    if (!s || !d) return;

    this.slotsLoading.set(true);
    this.bookingApi.availability(this.slug, s.id, d).subscribe({
      next: (res) => {
        this.slots.set(res.slots);
        this.slotsLoading.set(false);
      },
      error: () => this.slotsLoading.set(false),
    });
  }

  protected submit(details: any): void {
    const s = this.service();
    const slot = this.slot();
    if (!s || !slot || this.submitting()) return;

    this.submitting.set(true);

    const body = new BookingRequestDto({
      serviceId: s?.id,
      startsAt: slot?.startsAt,
      customerName: details?.customerName,
      customerPhone: details?.customerPhone,
    });

    this.bookingApi.request(this.slug, body)
      .subscribe({
        next: (res) => {
          this.submitting.set(false);
          this.booked.set(res);
          this.step.set('done');
        },
        error: (err: any) => {
          this.submitting.set(false);
          if (err.status === 409) {
            // Someone else took the slot: refresh the times and let the customer pick again.
            this.slot.set(null);
            this.step.set('schedule');
            this.loadSlots();
          }
        },
      });
  }
}
