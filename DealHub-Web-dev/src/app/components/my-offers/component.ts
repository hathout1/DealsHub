import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MyOfferComponent } from '../my-offer/component';

@Component({
  selector: 'app-my-offers',
  standalone: true,
  imports: [CommonModule, MyOfferComponent],
  template: `
    <div class="min-h-screen bg-gradient-to-br" style="background-color: #f5f7fa;">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-10">
        <!-- <div class="mb-6">
          <h1 class="text-2xl font-bold text-slate-900">My Offers</h1>
          <p class="text-sm text-slate-600">Manage your group buying offers</p>
        </div> -->

        <app-my-offer />
      </div>
    </div>
  `,
})
export class MyOffersComponent {}
