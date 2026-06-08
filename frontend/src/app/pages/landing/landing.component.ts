import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';

interface Review {
  text: string;
  author: string;
}

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, NavbarComponent],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.css'
})
export class LandingComponent {
  readonly reviews: Review[] = [
    { text: '"The fit on the luxury shirts is incredible. It drapes perfectly around the shoulders without feeling restrictive at all."', author: '— Rahul S., Chennai' },
    { text: '"Hands down the best smart-casual shirts I own. The attention to fine stitch details and premium fabric is highly obvious."', author: '— Vikram Malhotra' },
    { text: '"Incredibly fast checkout and secure processing. Received my sharp suiting package in perfect condition within 2 days."', author: '— Adithya K.' },
    { text: '"Atelier has completely elevated my office wardrobe essentials. Highly recommend the tailored collection."', author: '— Rohan Mehra' },
    { text: '"The smart street-ready staples are exceptionally comfortable. They hold up amazingly well even after multiple structural washes."', author: '— Dev Anand, Mumbai' },
    { text: '"Perfect minimalistic aesthetic layout. Finding sizes and checking out took me less than a minute. Flawless experience!"', author: '— Karthik R.' },
    { text: '"Excellent customer support backend. Had a slight sizing alteration query and it was completely sorted within hours."', author: '— Sanjay Dutt' },
    { text: '"The fabrics are incredibly soft yet durable. You can tell this is built by people who genuinely care about premium mens apparel."', author: '— Arjun Kapoor' },
    { text: '"Finally an Indian premium atelier brand delivering custom levels of structured luxury fit for standard ready-to-wear."', author: '— Vijay V., Bangalore' },
    { text: '"The Evening collection suits got me endless compliments. This is my permanent wardrobe destination moving forward."', author: '— Preetham J.' },
    { text: '"Seamless transaction, crisp packaging box presentation, and exceptional design cuts. Couldn\'t ask for more."', author: '— Manoj Kumar' }
  ];

  marqueeReviews(): Review[] {
    return [...this.reviews, ...this.reviews];
  }
}
