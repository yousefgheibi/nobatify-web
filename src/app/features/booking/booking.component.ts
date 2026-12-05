import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AvailabilityResponseDto, BookingsControllerService, BookingViewDto, BusinessControllerService, PublicBusinessResponseDto, PublicServiceDto } from '../../api/service-proxies';
import { ServiceStepComponent } from './components/service-step/service-step.component';

type Step = 'service' | 'schedule' | 'details' | 'done';

@Component({
  imports: [ServiceStepComponent],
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
  protected readonly slots = signal<AvailabilityResponseDto[]>([]);
  protected readonly slotsLoading = signal(false);
  protected readonly slot = signal<AvailabilityResponseDto | null>(null);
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
}
