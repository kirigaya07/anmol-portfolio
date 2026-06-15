import { Component } from '@angular/core';
import { ConfettiService } from '../../services/confetti.service';
import { ClipboardModule } from '@angular/cdk/clipboard';

@Component({
  selector: 'app-contact-me',
  standalone: true,
  imports: [ClipboardModule],
  templateUrl: './contact-me.component.html',
  styleUrl: './contact-me.component.css',
})
export class ContactMeComponent {
  constructor(public confettiService: ConfettiService) {}
  value = 'anmolchandrakariiit@gmail.com';

  handleClick() {
    // Celebrate, but let the link open the repo in a new tab (set on the anchor)
    // so the visitor keeps the portfolio open.
    this.confettiService.stars();
  }
}
