import { Component, inject, input, output } from '@angular/core';
import { formatToman } from '../../../../core/helper/format';
import { formatTehranDateTime } from '../../../../core/helper/jalali-date';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-details-step',
  templateUrl: './details-step.component.html',
})
export class DetailsStepComponent {
  private readonly fb = inject(FormBuilder);

  readonly serviceName = input.required<string>();
  readonly priceToman = input.required<number>();
  readonly startsAt = input.required<string | null>();
  readonly submitting = input(false);

  readonly submitted = output<any>();
  readonly back = output<void>();

  protected readonly toman = formatToman;
  protected readonly dateTime = formatTehranDateTime;

  protected readonly form = this.fb.nonNullable.group({
    customerName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    customerPhone: ['', [Validators.required, Validators.minLength(7)]],
  });

  protected submit(): void {
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitted.emit(this.form.getRawValue());
  }
}
