import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Chatbot } from '../../features/chatbot/chatbot';

@Component({
  standalone: true,
  selector: 'dh-hubs-list',
  imports: [CommonModule, RouterLink, Chatbot],
  template: `
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-xl font-semibold">Hubs</h2>
      <a routerLink="/hubs/new" class="px-3 py-2 bg-blue-600 text-white rounded">New Hub</a>
    </div>
    <div class="p-4 bg-white border rounded">
      REST endpoints for hubs list are planned. When ready, this page will fetch and display hubs.
    </div>
    <app-chatbot></app-chatbot>
  `,
})
export class HubsListComponent {}
