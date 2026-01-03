import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  standalone: true,
  selector: 'dh-hub-create',
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <h2 class="text-xl font-semibold mb-4">Create Hub</h2>
    <div class="p-4 bg-amber-50 border rounded mb-4" *ngIf="cooldownActive">
      You can create one hub every 24 hours. Please try again later.
    </div>
    <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-3 max-w-xl">
      <div>
        <label class="block text-sm font-medium text-slate-700">Name</label>
        <input class="mt-1 w-full border rounded px-3 py-2" formControlName="name" />
      </div>
      <button [disabled]="form.invalid || cooldownActive" class="px-4 py-2 bg-blue-600 disabled:opacity-50 text-white rounded">Create</button>
    </form>
  `,
})
export class HubCreateComponent {
  private fb = new FormBuilder();
  private lastCreatedAt: number | null = null;

  get cooldownActive(): boolean {
    if (!this.lastCreatedAt) return false;
    const ms24h = 24 * 60 * 60 * 1000;
    return Date.now() - this.lastCreatedAt < ms24h;
  }

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
  });

  submit() {
    if (this.form.invalid || this.cooldownActive) return;
    // Placeholder until backend POST /hubs is ready
    this.lastCreatedAt = Date.now();
    alert('Hub created (client placeholder).');
  }
}
