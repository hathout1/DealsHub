import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadingSpinnerComponent } from '../loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-page-loading',
  standalone: true,
  imports: [CommonModule, LoadingSpinnerComponent],
  template: `
    <div class="flex flex-col items-center justify-center min-h-[400px] w-full">
      <app-loading-spinner [size]="'lg'" [text]="message"></app-loading-spinner>
    </div>
  `,
})
export class PageLoadingComponent {
  @Input() message = 'Loading...';
}
