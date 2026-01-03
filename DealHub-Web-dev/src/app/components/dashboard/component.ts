import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  selector: 'dh-admin-dashboard',
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div>
        <h1 class="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
        <p class="text-slate-600 mt-1">Manage users, offers, hubs, and view analytics</p>
      </div>

      <!-- Tabs -->
      <div class="flex gap-2 border-b border-slate-200">
        <button 
          *ngFor="let tab of tabs"
          (click)="activeTab = tab.id"
          [class.border-b-2]="activeTab === tab.id"
          [class.border-blue-600]="activeTab === tab.id"
          [class.text-blue-600]="activeTab === tab.id"
          [class.text-slate-600]="activeTab !== tab.id"
          class="px-4 py-3 font-medium transition"
        >
          {{ tab.label }}
        </button>
      </div>

      <!-- Tab Content -->
      <div class="bg-white rounded-lg border border-slate-200 p-6">
        <!-- Users Tab -->
        <div *ngIf="activeTab === 'users'" class="space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-bold text-slate-900">Users Management</h2>
            <button class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium">
              + Add User
            </button>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th class="px-4 py-3 text-left font-semibold text-slate-900">Email</th>
                  <th class="px-4 py-3 text-left font-semibold text-slate-900">Role</th>
                  <th class="px-4 py-3 text-left font-semibold text-slate-900">Status</th>
                  <th class="px-4 py-3 text-left font-semibold text-slate-900">Joined</th>
                  <th class="px-4 py-3 text-left font-semibold text-slate-900">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200">
                <tr *ngFor="let user of mockUsers" class="hover:bg-slate-50">
                  <td class="px-4 py-3 text-slate-900">{{ user.email }}</td>
                  <td class="px-4 py-3">
                    <span [class]="'px-2 py-1 rounded text-xs font-medium ' + (user.role === 'Admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700')">
                      {{ user.role }}
                    </span>
                  </td>
                  <td class="px-4 py-3">
                    <span [class]="'px-2 py-1 rounded text-xs font-medium ' + (user.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700')">
                      {{ user.active ? 'Active' : 'Inactive' }}
                    </span>
                  </td>
                  <td class="px-4 py-3 text-slate-600">{{ user.joined | date:'short' }}</td>
                  <td class="px-4 py-3">
                    <button class="text-blue-600 hover:text-blue-700 text-sm font-medium">Edit</button>
                    <span class="mx-2 text-slate-300">|</span>
                    <button class="text-red-600 hover:text-red-700 text-sm font-medium">Delete</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Offers Tab -->
        <div *ngIf="activeTab === 'offers'" class="space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-bold text-slate-900">Offers Moderation</h2>
            <div class="flex gap-2">
              <select class="px-3 py-2 border border-slate-300 rounded-lg text-sm">
                <option>All Status</option>
                <option>Pending</option>
                <option>Approved</option>
                <option>Rejected</option>
              </select>
            </div>
          </div>
          <div class="grid gap-4">
            <div *ngFor="let offer of mockOffers" class="border border-slate-200 rounded-lg p-4 hover:shadow-md transition">
              <div class="flex items-start justify-between">
                <div class="flex-1">
                  <h3 class="font-semibold text-slate-900">{{ offer.title }}</h3>
                  <p class="text-sm text-slate-600 mt-1">{{ offer.description }}</p>
                  <p class="text-xs text-slate-500 mt-2">By: {{ offer.author }} • {{ offer.created | date:'short' }}</p>
                </div>
                <span [class]="'px-3 py-1 rounded-full text-xs font-medium ' + (offer.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' : offer.status === 'Approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700')">
                  {{ offer.status }}
                </span>
              </div>
              <div class="flex gap-2 mt-4">
                <button *ngIf="offer.status === 'Pending'" class="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded font-medium">
                  Approve
                </button>
                <button *ngIf="offer.status === 'Pending'" class="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-sm rounded font-medium">
                  Reject
                </button>
                <button class="px-3 py-1 border border-slate-300 text-slate-700 text-sm rounded font-medium hover:bg-slate-50">
                  View Details
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Hubs Tab -->
        <div *ngIf="activeTab === 'hubs'" class="space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-bold text-slate-900">Hubs Management</h2>
            <button class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium">
              + Create Hub
            </button>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div *ngFor="let hub of mockHubs" class="border border-slate-200 rounded-lg p-4 hover:shadow-md transition">
              <h3 class="font-semibold text-slate-900">{{ hub.name }}</h3>
              <p class="text-sm text-slate-600 mt-1">{{ hub.description }}</p>
              <div class="flex items-center justify-between mt-4">
                <div class="flex gap-4 text-sm text-slate-600">
                  <span>👥 {{ hub.members }} members</span>
                  <span>💬 {{ hub.messages }} messages</span>
                </div>
                <button class="text-blue-600 hover:text-blue-700 font-medium text-sm">Manage</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Analytics Tab -->
        <div *ngIf="activeTab === 'analytics'" class="space-y-6">
          <h2 class="text-xl font-bold text-slate-900">Analytics & Statistics</h2>
          
          <!-- Stats Grid -->
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div class="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
              <p class="text-sm text-blue-600 font-medium">Total Users</p>
              <p class="text-3xl font-bold text-blue-900 mt-2">{{ stats.totalUsers }}</p>
              <p class="text-xs text-blue-600 mt-1">+12% from last month</p>
            </div>
            <div class="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border border-green-200">
              <p class="text-sm text-green-600 font-medium">Total Offers</p>
              <p class="text-3xl font-bold text-green-900 mt-2">{{ stats.totalOffers }}</p>
              <p class="text-xs text-green-600 mt-1">+8% from last month</p>
            </div>
            <div class="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 border border-purple-200">
              <p class="text-sm text-purple-600 font-medium">Active Hubs</p>
              <p class="text-3xl font-bold text-purple-900 mt-2">{{ stats.activeHubs }}</p>
              <p class="text-xs text-purple-600 mt-1">+5% from last month</p>
            </div>
            <div class="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4 border border-orange-200">
              <p class="text-sm text-orange-600 font-medium">Pending Reviews</p>
              <p class="text-3xl font-bold text-orange-900 mt-2">{{ stats.pendingReviews }}</p>
              <p class="text-xs text-orange-600 mt-1">Action needed</p>
            </div>
          </div>

          <!-- Activity Chart Placeholder -->
          <div class="bg-slate-50 rounded-lg p-6 border border-slate-200">
            <h3 class="font-semibold text-slate-900 mb-4">Recent Activity</h3>
            <div class="space-y-3">
              <div *ngFor="let activity of recentActivity" class="flex items-center justify-between py-2 border-b border-slate-200 last:border-0">
                <div>
                  <p class="text-sm font-medium text-slate-900">{{ activity.action }}</p>
                  <p class="text-xs text-slate-600">{{ activity.user }}</p>
                </div>
                <p class="text-xs text-slate-500">{{ activity.time }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Settings Tab -->
        <div *ngIf="activeTab === 'settings'" class="space-y-6">
          <h2 class="text-xl font-bold text-slate-900">System Settings</h2>
          
          <div class="space-y-4">
            <div class="border border-slate-200 rounded-lg p-4">
              <div class="flex items-center justify-between">
                <div>
                  <h3 class="font-semibold text-slate-900">Maintenance Mode</h3>
                  <p class="text-sm text-slate-600 mt-1">Temporarily disable user access</p>
                </div>
                <input type="checkbox" class="w-5 h-5 rounded" />
              </div>
            </div>

            <div class="border border-slate-200 rounded-lg p-4">
              <div class="flex items-center justify-between">
                <div>
                  <h3 class="font-semibold text-slate-900">Email Notifications</h3>
                  <p class="text-sm text-slate-600 mt-1">Send admin alerts for important events</p>
                </div>
                <input type="checkbox" class="w-5 h-5 rounded" checked />
              </div>
            </div>

            <div class="border border-slate-200 rounded-lg p-4">
              <div class="flex items-center justify-between">
                <div>
                  <h3 class="font-semibold text-slate-900">Auto-approve Offers</h3>
                  <p class="text-sm text-slate-600 mt-1">Automatically approve offers from trusted users</p>
                </div>
                <input type="checkbox" class="w-5 h-5 rounded" />
              </div>
            </div>

            <div class="border border-slate-200 rounded-lg p-4">
              <h3 class="font-semibold text-slate-900 mb-3">Quotas</h3>
              <div class="space-y-3">
                <div>
                  <label class="text-sm font-medium text-slate-700">Offers per user (72h)</label>
                  <input type="number" value="1" class="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg" />
                </div>
                <div>
                  <label class="text-sm font-medium text-slate-700">Hubs per user (24h)</label>
                  <input type="number" value="1" class="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg" />
                </div>
              </div>
            </div>

            <button class="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium">
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class AdminDashboardComponent {
  activeTab = 'Admin';

  tabs = [
    { id: 'users', label: '👥 Users' },
    { id: 'offers', label: '🎁 Offers' },
    { id: 'hubs', label: '💬 Hubs' },
    { id: 'analytics', label: '📊 Analytics' },
    { id: 'settings', label: '⚙️ Settings' },
  ];

  mockUsers = [
    { email: 'test@example.com', role: 'User', active: true, joined: new Date('2025-01-15') },
    { email: 'admin@example.com', role: 'Admin', active: true, joined: new Date('2025-01-01') },
    { email: 'john@example.com', role: 'User', active: true, joined: new Date('2025-01-20') },
    { email: 'jane@example.com', role: 'User', active: false, joined: new Date('2025-01-25') },
  ];

  mockOffers = [
    { title: '50% Off Summer Collection', description: 'Limited time offer on all summer items', author: 'john@example.com', created: new Date(), status: 'Pending' },
    { title: 'Free Shipping on Orders $50+', description: 'Free shipping for all orders above $50', author: 'jane@example.com', created: new Date(Date.now() - 86400000), status: 'Approved' },
    { title: 'Buy 2 Get 1 Free', description: 'Special promotion on selected items', author: 'test@example.com', created: new Date(Date.now() - 172800000), status: 'Approved' },
  ];

  mockHubs = [
    { name: 'Tech Deals', description: 'Discuss the latest tech deals and gadgets', members: 245, messages: 1203 },
    { name: 'Fashion & Style', description: 'Share fashion tips and clothing deals', members: 189, messages: 856 },
    { name: 'Home & Garden', description: 'Home improvement and garden deals', members: 124, messages: 432 },
  ];

  stats = {
    totalUsers: 1234,
    totalOffers: 567,
    activeHubs: 42,
    pendingReviews: 8,
  };

  recentActivity = [
    { action: 'New user registered', user: 'alice@example.com', time: '2 minutes ago' },
    { action: 'Offer created', user: 'bob@example.com', time: '15 minutes ago' },
    { action: 'Hub created', user: 'charlie@example.com', time: '1 hour ago' },
    { action: 'User banned', user: 'admin@example.com', time: '3 hours ago' },
    { action: 'Offer approved', user: 'admin@example.com', time: '5 hours ago' },
  ];
}
