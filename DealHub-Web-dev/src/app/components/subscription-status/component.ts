import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-subscription-status',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8"
    >
      <div class="max-w-4xl mx-auto">
        <div class="text-center mb-8">
          <h2 class="text-3xl font-extrabold text-gray-900">Subscription Status</h2>
          <p class="mt-2 text-sm text-gray-600">Manage your subscription plan</p>
        </div>

        <!-- Placeholder Notice -->
        <div class="bg-yellow-50 border-l-4 border-yellow-400 p-6 mb-8 rounded-r-lg">
          <div class="flex">
            <div class="flex-shrink-0">
              <svg class="h-6 w-6 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fill-rule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clip-rule="evenodd"
                />
              </svg>
            </div>
            <div class="ml-3">
              <h3 class="text-sm font-medium text-yellow-800">Feature Not Available</h3>
              <p class="mt-2 text-sm text-yellow-700">
                The subscription feature is currently under development and will be available in a
                future release. For now, all users have access to standard features.
              </p>
            </div>
          </div>
        </div>

        <!-- Current Plan (Placeholder) -->
        <div class="bg-white rounded-lg shadow-xl p-8 mb-6">
          <div class="border-b border-gray-200 pb-6 mb-6">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-2xl font-bold text-gray-900">Free Plan</h3>
                <p class="text-sm text-gray-500 mt-1">Currently Active</p>
              </div>
              <div class="text-right">
                <p class="text-3xl font-bold text-gray-900">$0</p>
                <p class="text-sm text-gray-500">per month</p>
              </div>
            </div>
          </div>

          <div class="space-y-4">
            <div class="flex items-start">
              <svg
                class="h-6 w-6 text-green-500 flex-shrink-0"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fill-rule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clip-rule="evenodd"
                />
              </svg>
              <p class="ml-3 text-gray-700">Create and manage offers</p>
            </div>
            <div class="flex items-start">
              <svg
                class="h-6 w-6 text-green-500 flex-shrink-0"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fill-rule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clip-rule="evenodd"
                />
              </svg>
              <p class="ml-3 text-gray-700">Join and participate in hubs</p>
            </div>
            <div class="flex items-start">
              <svg
                class="h-6 w-6 text-green-500 flex-shrink-0"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fill-rule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clip-rule="evenodd"
                />
              </svg>
              <p class="ml-3 text-gray-700">Basic notification preferences</p>
            </div>
            <div class="flex items-start">
              <svg
                class="h-6 w-6 text-green-500 flex-shrink-0"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fill-rule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clip-rule="evenodd"
                />
              </svg>
              <p class="ml-3 text-gray-700">Access to all categories</p>
            </div>
          </div>
        </div>

        <!-- Coming Soon Premium Plans -->
        <div class="bg-white rounded-lg shadow-xl p-8">
          <h3 class="text-xl font-bold text-gray-900 mb-4">Premium Plans Coming Soon</h3>
          <p class="text-gray-600 mb-6">
            We're working on premium subscription plans that will offer additional features and
            benefits. Stay tuned for announcements!
          </p>

          <div class="grid md:grid-cols-2 gap-6">
            <!-- Premium Plan Preview -->
            <div class="border-2 border-blue-200 rounded-lg p-6 relative opacity-60">
              <div class="absolute top-4 right-4">
                <span class="bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full"
                  >Coming Soon</span
                >
              </div>
              <h4 class="text-lg font-bold text-gray-900 mb-2">Premium</h4>
              <p class="text-3xl font-bold text-gray-900 mb-4">
                $9.99<span class="text-sm text-gray-500">/mo</span>
              </p>
              <ul class="space-y-2 text-sm text-gray-600">
                <li>✓ Priority offer placement</li>
                <li>✓ Advanced analytics</li>
                <li>✓ Custom notifications</li>
                <li>✓ Ad-free experience</li>
              </ul>
            </div>

            <!-- Enterprise Plan Preview -->
            <div class="border-2 border-purple-200 rounded-lg p-6 relative opacity-60">
              <div class="absolute top-4 right-4">
                <span
                  class="bg-purple-100 text-purple-800 text-xs font-semibold px-3 py-1 rounded-full"
                  >Coming Soon</span
                >
              </div>
              <h4 class="text-lg font-bold text-gray-900 mb-2">Enterprise</h4>
              <p class="text-3xl font-bold text-gray-900 mb-4">
                $29.99<span class="text-sm text-gray-500">/mo</span>
              </p>
              <ul class="space-y-2 text-sm text-gray-600">
                <li>✓ All Premium features</li>
                <li>✓ Unlimited offers</li>
                <li>✓ API access</li>
                <li>✓ Dedicated support</li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Back Button -->
        <div class="mt-8 text-center">
          <button
            (click)="goBack()"
            class="px-6 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Back to Profile
          </button>
        </div>
      </div>
    </div>
  `,
})
export class SubscriptionStatusComponent implements OnInit {
  constructor(private router: Router) {}

  ngOnInit(): void {
    console.log('📋 Subscription Status (Placeholder) - Feature not yet implemented');
  }

  goBack(): void {
    this.router.navigate(['/update-profile']);
  }
}
