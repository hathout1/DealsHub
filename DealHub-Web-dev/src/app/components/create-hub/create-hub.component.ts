import { Component, OnInit, OnDestroy, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { trigger, transition, style, animate } from '@angular/animations';

export interface CreateHubDto {
  name: string;
  description: string;
  offerId: number;
  maxMembers: number;
}

export interface OfferOption {
  id: number;
  title: string;
}

@Component({
  selector: 'app-create-hub',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './create-hub.component.html',
  styleUrls: ['./create-hub.component.scss'],
  animations: [
    trigger('backdropFade', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('200ms ease-out', style({ opacity: 1 })),
      ]),
      transition(':leave', [animate('200ms ease-in', style({ opacity: 0 }))]),
    ]),
    trigger('modalSlide', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.9) translateY(-20px)' }),
        animate('250ms ease-out', style({ opacity: 1, transform: 'scale(1) translateY(0)' })),
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ opacity: 0, transform: 'scale(0.95) translateY(10px)' })),
      ]),
    ]),
  ],
})
export class CreateHubComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);

  @Input() offers: OfferOption[] = [];
  @Input() initial?: Partial<CreateHubDto>;

  @Output() submitted = new EventEmitter<CreateHubDto>();
  @Output() closed = new EventEmitter<void>();

  form!: FormGroup;
  isSubmitting = false;

  ngOnInit(): void {
    this.initForm();
    this.disableBodyScroll();

    if (this.initial) {
      this.form.patchValue(this.initial);
    }
  }

  ngOnDestroy(): void {
    this.enableBodyScroll();
  }

  private initForm(): void {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      description: ['', [Validators.maxLength(500)]],
      offerId: [null, [Validators.required]],
      maxMembers: [null, [Validators.required, Validators.min(1), Validators.max(1000)]],
    });
  }

  private disableBodyScroll(): void {
    document.body.style.overflow = 'hidden';
  }

  private enableBodyScroll(): void {
    document.body.style.overflow = '';
  }

  onBackdropClick(): void {
    this.close();
  }

  onModalClick(event: Event): void {
    event.stopPropagation();
  }

  close(): void {
    this.closed.emit();
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const formValue = this.form.value;

    // Ensure numeric values
    const dto: CreateHubDto = {
      name: formValue.name,
      description: formValue.description || '',
      offerId: Number(formValue.offerId),
      maxMembers: Number(formValue.maxMembers),
    };

    this.submitted.emit(dto);
  }

  // Helper methods for template
  hasError(field: string, errorType: string): boolean {
    const control = this.form.get(field);
    return !!(control && control.hasError(errorType) && control.touched);
  }

  isFieldInvalid(field: string): boolean {
    const control = this.form.get(field);
    return !!(control && control.invalid && control.touched);
  }
}
