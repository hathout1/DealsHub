import { Component, signal, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { trigger, transition, style, animate } from '@angular/animations';
import { CreateHubComponent, CreateHubDto, OfferOption } from '../create-hub/create-hub.component';

interface Offer {
  id: string;
  title: string;
  description: string;
  image: string;
  location: string;
  price: number;
  originalPrice: number;
}

interface Hub {
  id: string;
  name: string;
  description: string;
  status: 'Open' | 'Full';
  members: number;
  maxMembers: number;
  memberAvatars: string[];
  spotsLeft?: number;
}

@Component({
  standalone: true,
  selector: 'dh-view-hubs',
  imports: [CommonModule, CreateHubComponent],
  templateUrl: './component.html',
  styleUrls: ['./component.scss'],
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('400ms ease-out', style({ opacity: 1 })),
      ]),
    ]),
    trigger('slideIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('500ms ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
      ]),
    ]),
  ],
})
export class ViewHubsComponent {
  @Output() closeModal = new EventEmitter<void>();

  selectedTab = signal<'all' | 'available'>('all');
  showCreateHubModal = false;

  // Offers list for hub creation
  availableOffers: OfferOption[] = [
    { id: 1, title: 'Luxury Egyptian Cotton Bedding Set' },
    { id: 2, title: 'Summer Sale - Electronics 50% Off' },
    { id: 3, title: 'Group Buy - Furniture Discount' },
  ];

  offer = signal<Offer>({
    id: '1',
    title: 'Luxury Egyptian Cotton Bedding Set',
    description: 'Premium quality bedding set made from 100% Egyptian cotton',
    image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400',
    location: 'Alexandria',
    price: 89,
    originalPrice: 159,
  });

  hubs = signal<Hub[]>([
    {
      id: '1',
      name: 'Tech Deals Hub',
      description: 'Group buys for electronics and gadgets',
      status: 'Open',
      members: 3,
      maxMembers: 10,
      memberAvatars: [
        'https://i.pravatar.cc/150?img=1',
        'https://i.pravatar.cc/150?img=2',
        'https://i.pravatar.cc/150?img=3',
      ],
      spotsLeft: 7,
    },
    {
      id: '2',
      name: 'Foodies United',
      description: 'Restaurant deals and food bulk orders',
      status: 'Open',
      members: 2,
      maxMembers: 5,
      memberAvatars: ['https://i.pravatar.cc/150?img=4', 'https://i.pravatar.cc/150?img=5'],
      spotsLeft: 3,
    },
    {
      id: '3',
      name: 'Fashion Collective',
      description: 'Style and fashion group purchases',
      status: 'Full',
      members: 5,
      maxMembers: 5,
      memberAvatars: [
        'https://i.pravatar.cc/150?img=6',
        'https://i.pravatar.cc/150?img=7',
        'https://i.pravatar.cc/150?img=8',
        'https://i.pravatar.cc/150?img=9',
        'https://i.pravatar.cc/150?img=10',
      ],
      spotsLeft: 0,
    },
    {
      id: '4',
      name: 'Travel Buddies',
      description: 'Group travel deals and vacation packages',
      status: 'Open',
      members: 4,
      maxMembers: 8,
      memberAvatars: [
        'https://i.pravatar.cc/150?img=11',
        'https://i.pravatar.cc/150?img=12',
        'https://i.pravatar.cc/150?img=13',
        'https://i.pravatar.cc/150?img=14',
      ],
      spotsLeft: 4,
    },
  ]);

  joinHub(hubId: string) {
    console.log('Joining hub:', hubId);
    // Add logic to join hub
  }

  createNewHub() {
    this.showCreateHubModal = true;
  }

  closeCreateHubModal() {
    this.showCreateHubModal = false;
  }

  onHubCreated(dto: CreateHubDto) {
    console.log('Hub created:', dto);
    // TODO: Call your hub service to create the hub
    // this.hubService.createHub(dto).subscribe(...);
    this.showCreateHubModal = false;
  }

  close() {
    this.closeModal.emit();
  }
}
