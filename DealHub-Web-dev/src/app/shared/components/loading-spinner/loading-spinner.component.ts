import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="flex items-center justify-center"
      [class.p-8]="size === 'lg'"
      [class.p-4]="size === 'md'"
      [class.p-2]="size === 'sm'"
    >
      <div
        class="animate-spin rounded-full border-t-transparent"
        [class]="getSpinnerClasses()"
        [style.border-color]="color"
        style="border-top-color: transparent;"
      ></div>
      @if (text) {
      <span
        class="ml-3 text-gray-600 dark:text-gray-300"
        [class.text-sm]="size === 'sm'"
        [class.text-base]="size === 'md'"
        [class.text-lg]="size === 'lg'"
      >
        {{ text }}
      </span>
      }
    </div>
  `,
})
export class LoadingSpinnerComponent {
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() color = '#3b82f6'; // blue-500
  @Input() text?: string;

  getSpinnerClasses(): string {
    const sizeClasses = {
      sm: 'w-4 h-4 border-2',
      md: 'w-8 h-8 border-3',
      lg: 'w-12 h-12 border-4',
    };
    return sizeClasses[this.size];
  }
}
