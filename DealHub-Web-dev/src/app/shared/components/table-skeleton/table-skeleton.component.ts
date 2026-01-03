import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-table-skeleton',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="animate-pulse">
      <!-- Header skeleton -->
      <div
        class="flex gap-4 p-4 bg-gray-100 dark:bg-gray-800 rounded-t-lg border-b border-gray-200 dark:border-gray-700"
      >
        @for (col of columns; track $index) {
        <div
          class="h-4 bg-gray-300 dark:bg-gray-600 rounded"
          [style.width]="col.width || '100px'"
        ></div>
        }
      </div>

      <!-- Row skeletons -->
      @for (row of rowsArray; track $index) {
      <div class="flex gap-4 p-4 border-b border-gray-200 dark:border-gray-700">
        @for (col of columns; track $index) {
        <div
          class="h-4 bg-gray-200 dark:bg-gray-700 rounded"
          [style.width]="col.width || '100px'"
        ></div>
        }
      </div>
      }
    </div>
  `,
})
export class TableSkeletonComponent {
  @Input() rows = 5;
  @Input() columns: { width?: string }[] = [
    { width: '40px' },
    { width: '150px' },
    { width: '200px' },
    { width: '100px' },
    { width: '80px' },
    { width: '100px' },
  ];

  get rowsArray(): number[] {
    return Array(this.rows).fill(0);
  }
}
