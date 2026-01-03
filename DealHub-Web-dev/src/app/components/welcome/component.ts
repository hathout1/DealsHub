import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  standalone: true,
  selector: 'dh-welcome',
  imports: [CommonModule],
  templateUrl: './component.html',
  styleUrls: ['./component.scss'],
  animations: [
    trigger('fadeInUp', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(30px)' }),
        animate('800ms 200ms ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
      ]),
    ]),
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('600ms ease-out', style({ opacity: 1 })),
      ]),
    ]),
  ],
})
export class WelcomeComponent {
  constructor(private router: Router) {}

  getStarted() {
    this.router.navigate(['/auth/register']);
  }

  signIn() {
    this.router.navigate(['/auth/login']);
  }
}
