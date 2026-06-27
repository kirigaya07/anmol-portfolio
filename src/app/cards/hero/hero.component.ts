import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface RatedSkill {
  name: string;
  tier: 'expert' | 'advanced' | 'proficient' | 'working';
  label: string;
}

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css',
})
export class HeroComponent {
  // Real contribution graph (already used elsewhere in the app).
  readonly contribGraph = 'https://ghchart.rshah.org/39d353/kirigaya07';

  // Best-guess tiers — Anmol to correct.
  readonly skills: RatedSkill[] = [
    { name: 'TypeScript', tier: 'expert', label: 'expert' },
    { name: 'React', tier: 'expert', label: 'expert' },
    { name: 'Next.js', tier: 'advanced', label: 'advanced' },
    { name: 'Node.js', tier: 'advanced', label: 'advanced' },
    { name: 'PostgreSQL', tier: 'proficient', label: 'proficient' },
    { name: 'Tailwind', tier: 'proficient', label: 'proficient' },
    { name: 'C++', tier: 'working', label: 'competitive' },
  ];

  readonly tierKey: { tier: string; label: string }[] = [
    { tier: 'expert', label: 'expert' },
    { tier: 'advanced', label: 'advanced' },
    { tier: 'proficient', label: 'proficient' },
    { tier: 'working', label: 'working' },
  ];
}
