import { Component, signal, inject, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminService } from '../../core/services/admin.service';
import {
  AdminHubDto,
  AdminHubDetail,
  AdminPendingRequestDto,
  HubStatus,
} from '../../core/models/admin.models';
import { ToastService } from '../../shared/services/toast.service';
import { ConfirmDialogService } from '../../shared/services/confirm-dialog.service';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  standalone: true,
  selector: 'dh-admin-hubs',
  imports: [CommonModule, FormsModule, LoadingSpinnerComponent],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-slate-900 dark:text-gray-700">Hubs Management</h1>
          <p class="text-slate-600 dark:text-slate-400 mt-1">Manage all group buying hubs</p>
        </div>
      </div>

      <!-- Tabs -->
      <div class="border-b border-slate-200 dark:border-slate-700">
        <nav class="flex gap-4">
          <button
            (click)="activeTab.set('hubs')"
            [class]="
              activeTab() === 'hubs'
                ? 'px-4 py-2 text-blue-600 border-b-2 border-blue-600 font-medium'
                : 'px-4 py-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            "
          >
            All Hubs
          </button>
          <button
            (click)="activeTab.set('pending'); loadPendingRequests()"
            [class]="
              activeTab() === 'pending'
                ? 'px-4 py-2 text-blue-600 border-b-2 border-blue-600 font-medium flex items-center gap-2'
                : 'px-4 py-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-2'
            "
          >
            Pending Requests @if (pendingRequestsCount() > 0) {
            <span class="bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
              {{ pendingRequestsCount() }}
            </span>
            }
          </button>
        </nav>
      </div>

      <!-- Tab Content: All Hubs -->
      @if (activeTab() === 'hubs') {
      <!-- Filters -->
      <div
        class="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-4"
      >
        <div class="flex flex-wrap gap-4">
          <div class="flex-1 min-w-[200px]">
            <input
              type="text"
              [(ngModel)]="searchTerm"
              (ngModelChange)="onSearchChange()"
              placeholder="Search hubs..."
              class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg 
                     bg-white dark:bg-slate-700 text-slate-900 dark:text-white
                     focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                     placeholder-slate-400 dark:placeholder-slate-500"
            />
          </div>
          <select
            [(ngModel)]="statusFilter"
            (ngModelChange)="onFilterChange()"
            class="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg 
                   bg-white dark:bg-slate-700 text-slate-900 dark:text-white
                   focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Status</option>
            <option value="Open">Open</option>
            <option value="InProgress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <button
            (click)="resetFilters()"
            class="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg 
                   hover:bg-slate-50 dark:hover:bg-slate-700 font-medium
                   text-slate-700 dark:text-slate-300"
          >
            Reset Filters
          </button>
        </div>
      </div>

      <!-- Loading State -->
      @if (isLoading()) {
      <div class="flex justify-center py-12">
        <app-loading-spinner size="lg" text="Loading hubs..."></app-loading-spinner>
      </div>
      } @else if (error()) {
      <!-- Error State -->
      <div
        class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 text-center"
      >
        <p class="text-red-600 dark:text-red-400 mb-4">{{ error() }}</p>
        <button
          (click)="loadHubs()"
          class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
        >
          Retry
        </button>
      </div>
      } @else if (hubs().length === 0) {
      <div
        class="text-center py-12 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
      >
        <p class="text-slate-500 dark:text-slate-400 text-lg">No hubs found</p>
      </div>
      } @else {
      <!-- Hubs Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        @for (hub of hubs(); track hub.hubCode) {
        <div
          class="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6 hover:shadow-lg transition"
        >
          <!-- Hub Header -->
          <div class="flex items-start justify-between mb-4">
            <div class="flex items-center gap-3">
              @if (hub.offerImageUrl) {
              <img
                [src]="hub.offerImageUrl"
                [alt]="hub.name"
                class="w-12 h-12 rounded-lg object-cover"
                (error)="onImageError($event)"
              />
              } @else {
              <div
                class="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-white text-xl font-bold"
              >
                {{ (hub.name || hub.hubCode || 'H').charAt(0) }}
              </div>
              }
              <div>
                <h3 class="font-semibold text-slate-900 dark:text-white line-clamp-1">
                  {{ hub.name || hub.hubCode }}
                </h3>
                <p class="text-xs text-slate-500 dark:text-slate-400">{{ hub.hubCode }}</p>
              </div>
            </div>
            <span [class]="getStatusClasses(hub.status)">
              {{ hub.status }}
            </span>
          </div>

          <!-- Offer Info -->
          <p class="text-sm text-slate-600 dark:text-slate-400 mb-4 line-clamp-2">
            {{ hub.offerTitle || 'No offer linked' }}
          </p>

          <!-- Owner -->
          <div
            class="flex items-center gap-2 mb-4 pb-4 border-b border-slate-200 dark:border-slate-700"
          >
            <div
              class="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold"
            >
              {{ (hub.ownerName || 'U').charAt(0) }}
            </div>
            <span class="text-sm text-slate-600 dark:text-slate-400"
              >by {{ hub.ownerName || 'Unknown' }}</span
            >
          </div>

          <!-- Stats -->
          <div class="grid grid-cols-3 gap-4 mb-4">
            <div class="text-center">
              <div
                class="flex items-center justify-center gap-1 text-slate-600 dark:text-slate-400 mb-1"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <p class="text-lg font-bold text-slate-900 dark:text-white">
                {{ hub.participantsCount || 0 }}
              </p>
              <p class="text-xs text-slate-500 dark:text-slate-400">
                / {{ hub.maxParticipants || '?' }}
              </p>
            </div>
            <div class="text-center">
              <div
                class="flex items-center justify-center gap-1 text-slate-600 dark:text-slate-400 mb-1"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
              </div>
              <p class="text-lg font-bold text-slate-900 dark:text-white">
                {{ hub.messagesCount || 0 }}
              </p>
              <p class="text-xs text-slate-500 dark:text-slate-400">Messages</p>
            </div>
            <div class="text-center">
              <p class="text-xs text-slate-500 dark:text-slate-400 mb-1">Created</p>
              <p class="text-sm font-medium text-slate-900 dark:text-white">
                {{ hub.createdAt ? (hub.createdAt | date : 'shortDate') : 'N/A' }}
              </p>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex gap-2">
            <button
              (click)="viewHub(hub)"
              class="flex-1 px-3 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 
                         text-sm rounded-lg font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition"
            >
              View Details
            </button>
            <div class="relative">
              <button
                (click)="toggleMenu(hub.hubCode)"
                class="px-3 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 
                           rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
                  />
                </svg>
              </button>

              <!-- Dropdown Menu -->
              @if (openMenuId() === hub.hubCode) {
              <div
                class="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 py-1 z-10"
              >
                @if (hub.status === 'Open' || hub.status === 'InProgress') {
                <button
                  (click)="completeHub(hub); toggleMenu('')"
                  class="w-full px-4 py-2 text-left text-sm text-green-600 hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  Mark Complete
                </button>
                <button
                  (click)="cancelHub(hub); toggleMenu('')"
                  class="w-full px-4 py-2 text-left text-sm text-amber-600 hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  Cancel Hub
                </button>
                }
                <button
                  (click)="deleteHub(hub); toggleMenu('')"
                  class="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  Delete Hub
                </button>
              </div>
              }
            </div>
          </div>
        </div>
        }
      </div>

      <!-- Pagination -->
      <div
        class="flex items-center justify-between bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 px-6 py-4"
      >
        <p class="text-sm text-slate-600 dark:text-slate-400">
          Showing {{ (page() - 1) * pageSize() + 1 }} to
          {{ Math.min(page() * pageSize(), total()) }} of {{ total() }} hubs
        </p>
        <div class="flex gap-2">
          <button
            (click)="goToPage(page() - 1)"
            [disabled]="page() <= 1"
            class="px-3 py-1 border border-slate-300 dark:border-slate-600 rounded text-sm 
                     hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed
                     text-slate-700 dark:text-slate-300"
          >
            Previous
          </button>
          @for (p of pageNumbers(); track p) {
          <button
            (click)="goToPage(p)"
            [class]="
              p === page()
                ? 'px-3 py-1 bg-blue-600 text-white rounded text-sm'
                : 'px-3 py-1 border border-slate-300 dark:border-slate-600 rounded text-sm hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
            "
          >
            {{ p }}
          </button>
          }
          <button
            (click)="goToPage(page() + 1)"
            [disabled]="page() >= totalPages()"
            class="px-3 py-1 border border-slate-300 dark:border-slate-600 rounded text-sm 
                     hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed
                     text-slate-700 dark:text-slate-300"
          >
            Next
          </button>
        </div>
      </div>
      } }
      <!-- End of hubs tab content -->

      <!-- Tab Content: Pending Requests -->
      @if (activeTab() === 'pending') { @if (isLoadingPending()) {
      <div class="flex justify-center py-12">
        <app-loading-spinner size="lg" text="Loading pending requests..."></app-loading-spinner>
      </div>
      } @else if (pendingRequests().length === 0) {
      <div
        class="text-center py-12 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
      >
        <div class="text-4xl mb-4">✓</div>
        <p class="text-slate-500 dark:text-slate-400 text-lg">No pending requests</p>
        <p class="text-sm text-slate-400 dark:text-slate-500 mt-2">
          All hub join requests have been processed
        </p>
      </div>
      } @else {
      <div
        class="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden"
      >
        <table class="w-full">
          <thead class="bg-slate-50 dark:bg-slate-700/50">
            <tr>
              <th
                class="text-left py-3 px-4 text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                User
              </th>
              <th
                class="text-left py-3 px-4 text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                Hub
              </th>
              <th
                class="text-left py-3 px-4 text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                Offer
              </th>
              <th
                class="text-left py-3 px-4 text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                Requested
              </th>
              <th
                class="text-left py-3 px-4 text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-slate-700">
            @for (request of pendingRequests(); track request.id) {
            <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition">
              <td class="py-4 px-4">
                <div class="flex items-center gap-3">
                  @if (request.userProfileImageUrl || request.userAvatar) {
                  <img
                    [src]="request.userProfileImageUrl || request.userAvatar"
                    [alt]="request.userName"
                    class="w-10 h-10 rounded-full object-cover"
                    (error)="onImageError($event)"
                  />
                  } @else {
                  <div
                    class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold"
                  >
                    {{ (request.userName || 'U').charAt(0) }}
                  </div>
                  }
                  <div>
                    <p class="font-medium text-slate-900 dark:text-white">{{ request.userName }}</p>
                    <p class="text-sm text-slate-500 dark:text-slate-400">
                      {{ request.userEmail }}
                    </p>
                  </div>
                </div>
              </td>
              <td class="py-4 px-4">
                <p class="font-medium text-slate-900 dark:text-white">{{ request.hubTitle }}</p>
                <p class="text-xs text-slate-500 dark:text-slate-400">{{ request.hubCode }}</p>
              </td>
              <td class="py-4 px-4 text-sm text-slate-600 dark:text-slate-400">
                {{ request.offerTitle }}
              </td>
              <td class="py-4 px-4 text-sm text-slate-600 dark:text-slate-400">
                {{ request.requestedAt | date : 'medium' }}
              </td>
              <td class="py-4 px-4">
                <div class="flex items-center gap-2">
                  <button
                    (click)="approveRequest(request)"
                    [disabled]="processingRequestId() === request.id"
                    class="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg font-medium transition disabled:opacity-50"
                  >
                    @if (processingRequestId() === request.id && processingAction() === 'approve') {
                    <span
                      class="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
                    ></span>
                    } @else { Approve }
                  </button>
                  <button
                    (click)="rejectRequest(request)"
                    [disabled]="processingRequestId() === request.id"
                    class="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-sm rounded-lg font-medium transition disabled:opacity-50"
                  >
                    @if (processingRequestId() === request.id && processingAction() === 'reject') {
                    <span
                      class="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
                    ></span>
                    } @else { Reject }
                  </button>
                </div>
              </td>
            </tr>
            }
          </tbody>
        </table>
      </div>
      } }

      <!-- Hub Detail Modal -->
      @if (selectedHub()) {
      <div
        class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        (click)="closeHubDetail()"
      >
        <div
          class="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          (click)="$event.stopPropagation()"
        >
          @if (hubDetail(); as hub) {
          <!-- Modal Header -->
          <div
            class="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between"
          >
            <h3 class="text-lg font-semibold text-slate-900 dark:text-white">Hub Details</h3>
            <button
              (click)="closeHubDetail()"
              class="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition"
            >
              <svg
                class="w-5 h-5 text-slate-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <!-- Modal Body -->
          <div class="px-6 py-4 space-y-6">
            <!-- Hub Info -->
            <div class="flex items-start gap-4">
              @if (hub.offerImageUrl) {
              <img
                [src]="hub.offerImageUrl"
                [alt]="hub.name"
                class="w-24 h-24 rounded-lg object-cover"
              />
              } @else {
              <div
                class="w-24 h-24 rounded-lg bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-white text-3xl font-bold"
              >
                {{ (hub.name || hub.hubCode || 'H').charAt(0) }}
              </div>
              }
              <div class="flex-1">
                <div class="flex items-center gap-2 mb-2">
                  <h4 class="text-xl font-bold text-slate-900 dark:text-white">
                    {{ hub.name || hub.hubCode }}
                  </h4>
                  <span [class]="getStatusClasses(hub.status)">{{ hub.status }}</span>
                </div>
                <p class="text-sm text-slate-500 dark:text-slate-400">Code: {{ hub.hubCode }}</p>
                <p class="text-slate-600 dark:text-slate-400 mt-2">
                  {{ hub.offerTitle || 'No offer linked' }}
                </p>
              </div>
            </div>

            <!-- Details Grid -->
            <div class="grid grid-cols-2 gap-4">
              <div>
                <p class="text-sm text-slate-500 dark:text-slate-400">Owner</p>
                <p class="font-medium text-slate-900 dark:text-white">{{ hub.ownerName }}</p>
                <p class="text-xs text-slate-500 dark:text-slate-400">{{ hub.ownerEmail }}</p>
              </div>
              <div>
                <p class="text-sm text-slate-500 dark:text-slate-400">Participants</p>
                <p class="font-medium text-slate-900 dark:text-white">
                  {{ hub.participantsCount }} / {{ hub.maxParticipants }}
                </p>
              </div>
              <div>
                <p class="text-sm text-slate-500 dark:text-slate-400">Created</p>
                <p class="font-medium text-slate-900 dark:text-white">
                  {{ hub.createdAt | date : 'medium' }}
                </p>
              </div>
              @if (hub.completedAt) {
              <div>
                <p class="text-sm text-slate-500 dark:text-slate-400">Completed</p>
                <p class="font-medium text-green-600">{{ hub.completedAt | date : 'medium' }}</p>
              </div>
              } @if (hub.cancelledAt) {
              <div>
                <p class="text-sm text-slate-500 dark:text-slate-400">Cancelled</p>
                <p class="font-medium text-red-600">{{ hub.cancelledAt | date : 'medium' }}</p>
              </div>
              }
            </div>

            <!-- Cancellation Reason -->
            @if (hub.cancellationReason) {
            <div
              class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3"
            >
              <p class="text-sm text-red-600 dark:text-red-400 font-medium">Cancellation Reason:</p>
              <p class="text-sm text-red-700 dark:text-red-300">{{ hub.cancellationReason }}</p>
            </div>
            }

            <!-- Participants List -->
            @if (hub.participants && hub.participants.length > 0) {
            <div>
              <h5 class="font-medium text-slate-900 dark:text-white mb-3">Participants</h5>
              <div class="space-y-2 max-h-48 overflow-y-auto">
                @for (participant of hub.participants; track participant.userId) {
                <div
                  class="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-700/50 rounded-lg"
                >
                  <div class="flex items-center gap-3">
                    <div
                      class="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-sm font-bold"
                    >
                      {{ (participant.fullName || 'U').charAt(0) }}
                    </div>
                    <div>
                      <p class="text-sm font-medium text-slate-900 dark:text-white">
                        {{ participant.fullName }}
                        @if (participant.role === 'Owner') {
                        <span
                          class="ml-2 text-xs bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 px-2 py-0.5 rounded"
                          >Owner</span
                        >
                        }
                      </p>
                      <p class="text-xs text-slate-500 dark:text-slate-400">
                        {{ participant.email }}
                      </p>
                    </div>
                  </div>
                  @if (participant.role !== 'Owner') {
                  <button
                    (click)="removeParticipant(hub.hubCode, participant.userId)"
                    class="text-red-500 hover:text-red-700 p-1"
                    title="Remove participant"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                  }
                </div>
                }
              </div>
            </div>
            }
          </div>

          <!-- Modal Footer -->
          <div
            class="px-6 py-4 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3"
          >
            <button
              (click)="goToHubChat(hub.hubCode)"
              class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
            >
              View Hub Chat
            </button>
            @if (hub.status === 'Open' || hub.status === 'InProgress') {
            <button
              (click)="completeHub(selectedHub()!); closeHubDetail()"
              class="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition"
            >
              Mark Complete
            </button>
            <button
              (click)="cancelHub(selectedHub()!); closeHubDetail()"
              class="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-medium transition"
            >
              Cancel Hub
            </button>
            }
            <button
              (click)="closeHubDetail()"
              class="px-4 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 
                         text-slate-700 dark:text-slate-300 rounded-lg font-medium transition"
            >
              Close
            </button>
          </div>
          } @else {
          <div class="p-8 flex justify-center">
            <app-loading-spinner size="md" text="Loading hub details..."></app-loading-spinner>
          </div>
          }
        </div>
      </div>
      }
    </div>
  `,
})
export class AdminHubsComponent implements OnInit {
  private adminService = inject(AdminService);
  private toast = inject(ToastService);
  private confirmDialog = inject(ConfirmDialogService);
  private router = inject(Router);

  // Tab state
  activeTab = signal<'hubs' | 'pending'>('hubs');

  // State
  hubs = signal<AdminHubDto[]>([]);
  isLoading = signal(true);
  error = signal<string | null>(null);

  // Pending requests state
  pendingRequests = signal<AdminPendingRequestDto[]>([]);
  isLoadingPending = signal(false);
  pendingRequestsCount = signal(0);
  processingRequestId = signal<number | null>(null);
  processingAction = signal<'approve' | 'reject' | null>(null);

  // Pagination
  page = signal(1);
  pageSize = signal(10);
  total = signal(0);
  totalPages = signal(0);

  // Filters
  searchTerm = '';
  statusFilter = '';
  private searchTimeout: any;

  // Menu state
  openMenuId = signal<string>('');

  // Detail modal
  selectedHub = signal<AdminHubDto | null>(null);
  hubDetail = signal<AdminHubDetail | null>(null);

  // Helper for template
  Math = Math;

  pageNumbers = computed(() => {
    const total = this.totalPages();
    const current = this.page();
    const pages: number[] = [];

    let start = Math.max(1, current - 2);
    let end = Math.min(total, current + 2);

    if (current <= 3) {
      end = Math.min(5, total);
    }
    if (current >= total - 2) {
      start = Math.max(1, total - 4);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  });

  ngOnInit(): void {
    this.loadHubs();
    this.loadPendingRequestsCount();
  }

  loadHubs(): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.adminService
      .getHubs(this.page(), this.pageSize(), this.statusFilter || undefined)
      .subscribe({
        next: (response) => {
          this.hubs.set(response.items);
          this.total.set(response.total ?? response.totalCount ?? 0);
          this.totalPages.set(
            (response.totalPages ??
              Math.ceil((response.total ?? response.totalCount ?? 0) / this.pageSize())) ||
              1
          );
          this.isLoading.set(false);
        },
        error: (err) => {
          console.error('Failed to load hubs', err);
          this.error.set(err.error?.message || 'Failed to load hubs. Please try again.');
          this.isLoading.set(false);
          this.toast.error('Failed to load hubs');
        },
      });
  }

  onSearchChange(): void {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.page.set(1);
      this.loadHubs();
    }, 300);
  }

  onFilterChange(): void {
    this.page.set(1);
    this.loadHubs();
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.statusFilter = '';
    this.page.set(1);
    this.loadHubs();
  }

  goToPage(newPage: number): void {
    if (newPage < 1 || newPage > this.totalPages()) return;
    this.page.set(newPage);
    this.loadHubs();
  }

  toggleMenu(hubCode: string): void {
    if (this.openMenuId() === hubCode) {
      this.openMenuId.set('');
    } else {
      this.openMenuId.set(hubCode);
    }
  }

  viewHub(hub: AdminHubDto): void {
    this.selectedHub.set(hub);
    this.hubDetail.set(null);

    this.adminService.getHubByCode(hub.hubCode).subscribe({
      next: (detail) => {
        this.hubDetail.set(detail);
      },
      error: (err) => {
        console.error('Failed to load hub details', err);
        this.toast.error('Failed to load hub details');
        // Still show basic info
        this.hubDetail.set(hub as AdminHubDetail);
      },
    });
  }

  closeHubDetail(): void {
    this.selectedHub.set(null);
    this.hubDetail.set(null);
  }

  goToHubChat(hubCode: string): void {
    this.closeHubDetail();
    this.router.navigate(['/hubs', hubCode]);
  }

  completeHub(hub: AdminHubDto): void {
    this.adminService.completeHub(hub.hubCode).subscribe({
      next: () => {
        this.toast.success(`Hub "${hub.name}" has been marked as completed`);
        this.loadHubs();
      },
      error: (err) => {
        console.error('Failed to complete hub', err);
        this.toast.error(err.error?.message || 'Failed to complete hub');
      },
    });
  }

  async cancelHub(hub: AdminHubDto): Promise<void> {
    const result = await this.confirmDialog.confirm({
      title: 'Cancel Hub',
      message: `Are you sure you want to cancel "${hub.name}"? This action cannot be undone.`,
      confirmText: 'Cancel Hub',
      cancelText: 'Keep Open',
      confirmButtonClass: 'warning',
      showReasonInput: true,
      reasonLabel: 'Reason for cancellation',
      reasonPlaceholder: 'Enter the reason for cancelling this hub...',
    });

    if (!result.confirmed) return;

    this.adminService.cancelHub(hub.hubCode, { reason: result.reason }).subscribe({
      next: () => {
        this.toast.success(`Hub "${hub.name}" has been cancelled`);
        this.loadHubs();
      },
      error: (err) => {
        console.error('Failed to cancel hub', err);
        this.toast.error(err.error?.message || 'Failed to cancel hub');
      },
    });
  }

  async deleteHub(hub: AdminHubDto): Promise<void> {
    const result = await this.confirmDialog.confirmDelete(hub.name, 'hub');

    if (!result.confirmed) return;

    this.adminService.deleteHub(hub.hubCode).subscribe({
      next: () => {
        this.toast.success(`Hub "${hub.name}" has been deleted`);
        this.loadHubs();
      },
      error: (err) => {
        console.error('Failed to delete hub', err);
        this.toast.error(err.error?.message || 'Failed to delete hub');
      },
    });
  }

  async removeParticipant(hubCode: string, userId: number): Promise<void> {
    const result = await this.confirmDialog.confirm({
      title: 'Remove Participant',
      message: 'Are you sure you want to remove this participant from the hub?',
      confirmText: 'Remove',
      cancelText: 'Cancel',
      confirmButtonClass: 'danger',
    });

    if (!result.confirmed) return;

    this.adminService.removeParticipant(hubCode, userId).subscribe({
      next: () => {
        this.toast.success('Participant removed successfully');
        // Reload hub details
        if (this.selectedHub()) {
          this.viewHub(this.selectedHub()!);
        }
        this.loadHubs();
      },
      error: (err) => {
        console.error('Failed to remove participant', err);
        this.toast.error(err.error?.message || 'Failed to remove participant');
      },
    });
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'assets/images/placeholder.jpg';
  }

  getStatusClasses(status: string): string {
    const base = 'px-2 py-1 rounded-full text-xs font-medium border';
    switch (status) {
      case 'Open':
        return `${base} bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800`;
      case 'InProgress':
        return `${base} bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800`;
      case 'Completed':
        return `${base} bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-400 dark:border-purple-800`;
      case 'Cancelled':
        return `${base} bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800`;
      default:
        return `${base} bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-700 dark:text-slate-400 dark:border-slate-600`;
    }
  }

  // ==================== PENDING REQUESTS METHODS ====================

  loadPendingRequestsCount(): void {
    this.adminService.getPendingHubRequests(1, 1).subscribe({
      next: (response) => {
        this.pendingRequestsCount.set(response.total ?? response.totalCount ?? 0);
      },
      error: (err) => {
        console.error('Failed to load pending requests count', err);
      },
    });
  }

  loadPendingRequests(): void {
    this.isLoadingPending.set(true);

    this.adminService.getPendingHubRequests(1, 50).subscribe({
      next: (response) => {
        this.pendingRequests.set(response.items);
        this.pendingRequestsCount.set(response.total ?? response.totalCount ?? 0);
        this.isLoadingPending.set(false);
      },
      error: (err) => {
        console.error('Failed to load pending requests', err);
        this.toast.error('Failed to load pending hub requests');
        this.isLoadingPending.set(false);
      },
    });
  }

  approveRequest(request: AdminPendingRequestDto): void {
    this.processingRequestId.set(request.id);
    this.processingAction.set('approve');

    this.adminService.approveHubParticipant(request.hubCode, request.userId).subscribe({
      next: () => {
        this.toast.success(`Approved ${request.userName} to join ${request.hubTitle}`);
        // Remove from local list
        this.pendingRequests.update((reqs) => reqs.filter((r) => r.id !== request.id));
        this.pendingRequestsCount.update((c) => Math.max(0, c - 1));
        this.processingRequestId.set(null);
        this.processingAction.set(null);
      },
      error: (err) => {
        console.error('Failed to approve request', err);
        this.toast.error(err.error?.message || 'Failed to approve request');
        this.processingRequestId.set(null);
        this.processingAction.set(null);
      },
    });
  }

  async rejectRequest(request: AdminPendingRequestDto): Promise<void> {
    const result = await this.confirmDialog.confirm({
      title: 'Reject Join Request',
      message: `Are you sure you want to reject ${request.userName}'s request to join ${request.hubTitle}?`,
      confirmText: 'Reject',
      cancelText: 'Cancel',
      confirmButtonClass: 'danger',
      showReasonInput: true,
      reasonLabel: 'Reason for rejection (optional)',
      reasonPlaceholder: 'Enter a reason...',
    });

    if (!result.confirmed) return;

    this.processingRequestId.set(request.id);
    this.processingAction.set('reject');

    this.adminService
      .rejectHubParticipant(request.hubCode, request.userId, result.reason)
      .subscribe({
        next: () => {
          this.toast.success(`Rejected ${request.userName}'s request`);
          // Remove from local list
          this.pendingRequests.update((reqs) => reqs.filter((r) => r.id !== request.id));
          this.pendingRequestsCount.update((c) => Math.max(0, c - 1));
          this.processingRequestId.set(null);
          this.processingAction.set(null);
        },
        error: (err) => {
          console.error('Failed to reject request', err);
          this.toast.error(err.error?.message || 'Failed to reject request');
          this.processingRequestId.set(null);
          this.processingAction.set(null);
        },
      });
  }
}
