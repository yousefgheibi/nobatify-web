import { Component, input, output } from '@angular/core';
import { PublicServiceDto } from '../../../../api/service-proxies';
import { formatDuration, formatToman } from '../../../../core/helper/format';

@Component({
  imports: [],
  selector: 'app-service-step',
  templateUrl: './service-step.component.html',
})
export class ServiceStepComponent {
  readonly services = input.required<PublicServiceDto[]>();
  readonly picked = output<PublicServiceDto>();


  protected readonly toman = formatToman;
  protected readonly duration = formatDuration;
}
