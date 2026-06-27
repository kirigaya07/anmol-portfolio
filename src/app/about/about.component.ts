import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { ABOUT_ME, EDUCATION, WORK_EXPERIENCE } from '../data/about.data';
import { WorkExperience } from '../models/portfolio.models';

interface Commit {
  hash: string;
  date: string;
  title: string;
  subtitle?: string;
  place?: string;
  kind: 'work' | 'edu' | 'milestone';
  head?: boolean;
  note?: string;
  work?: WorkExperience;
}

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [],
  templateUrl: './about.component.html',
  styleUrl: './about.component.css',
})
export class AboutComponent implements AfterViewInit, OnDestroy {
  @ViewChild('timeline') timelineRef?: ElementRef<HTMLElement>;
  @ViewChild('flowSvg') svgRef?: ElementRef<SVGSVGElement>;
  @ViewChild('basePath') baseRef?: ElementRef<SVGPathElement>;
  @ViewChild('litPath') litRef?: ElementRef<SVGPathElement>;
  @ViewChild('trailPath') trailRef?: ElementRef<SVGPathElement>;
  @ViewChild('flowHead') headRef?: ElementRef<SVGCircleElement>;
  @ViewChildren('commitEl') commitEls!: QueryList<ElementRef<HTMLElement>>;
  @ViewChildren('nodeEl') nodeEls!: QueryList<ElementRef<HTMLElement>>;

  private observer?: IntersectionObserver;
  private rafId = 0;
  private litLength = 0;
  private readonly trailLen = 130; // px of glowing tail chasing the comet head
  private readonly onScroll = () => this.scheduleProgress();
  private readonly onResize = () => this.buildFlow();

  aboutme = ABOUT_ME;
  expanded: string | null = '39d353'; // newest role open by default

  private work = (id: number): WorkExperience =>
    WORK_EXPERIENCE.find((w) => w.id === id)!;

  // The career rendered as a git log — newest commit (HEAD) first.
  commits: Commit[] = [
    {
      hash: '39d353',
      date: 'Feb 2026 — Present',
      title: 'ThinkByte.AI',
      subtitle: 'Tech Intern',
      place: 'Remote',
      kind: 'work',
      head: true,
      work: this.work(4),
    },
    {
      hash: 'a1f9c2',
      date: 'Nov 2025 — Feb 2026',
      title: 'Stock Register',
      subtitle: 'Frontend Developer Intern',
      place: 'Remote',
      kind: 'work',
      work: this.work(2),
    },
    {
      hash: '7b30e8',
      date: 'May 2025 — Oct 2025',
      title: 'M-Core Pvt. Ltd.',
      subtitle: 'Full Stack Developer Intern',
      place: 'Chennai, India',
      kind: 'work',
      work: this.work(1),
    },
    {
      hash: 'c0ffee',
      date: '2024',
      title: 'First MERN app shipped',
      kind: 'milestone',
      note: 'Curiosity pulled me from competitive programming toward the web — I built and shipped my first full MERN application, then levelled up with Next.js and TypeScript.',
    },
    {
      hash: '1a2b3c',
      date: '2022 — Present',
      title: 'IIIT Senapati, Manipur',
      subtitle: 'B.Tech, Information Technology',
      place: 'Imphal, Manipur',
      kind: 'edu',
      note: 'Where it started — C++ and competitive programming.',
    },
    {
      hash: '00b1e2',
      date: '2020 — 2021',
      title: 'KV Mahasamund',
      subtitle: 'Class 12 · Computer Science',
      place: 'Chhattisgarh',
      kind: 'edu',
    },
    {
      hash: '0f1a2d',
      date: '2018 — 2019',
      title: 'KV Mahasamund',
      subtitle: 'Class 10 (SSLC)',
      place: 'Chhattisgarh',
      kind: 'edu',
    },
  ];

  toggle(hash: string): void {
    this.expanded = this.expanded === hash ? null : hash;
    // Expansion changes layout height — redraw the curve once it settles.
    requestAnimationFrame(() => this.buildFlow());
    setTimeout(() => this.buildFlow(), 380);
  }

  isValidLink(link: string | undefined): boolean {
    return !!link && link !== '#';
  }

  ngAfterViewInit(): void {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion) {
      this.commitEls.forEach((el) => el.nativeElement.classList.add('in-view'));
    } else {
      this.observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('in-view');
              this.observer?.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.15, rootMargin: '0px 0px -12% 0px' }
      );
      this.commitEls.forEach((el) => this.observer!.observe(el.nativeElement));
    }

    window.addEventListener('scroll', this.onScroll, { passive: true });
    window.addEventListener('resize', this.onResize, { passive: true });

    // Draw the curve once layout (and fonts) are ready.
    this.buildFlow();
    requestAnimationFrame(() => this.buildFlow());
    (document as Document & { fonts?: FontFaceSet }).fonts?.ready.then(() =>
      this.buildFlow()
    );
    setTimeout(() => this.buildFlow(), 400);
  }

  /** Measure node centres and draw a smooth serpentine path through them. */
  private buildFlow(): void {
    const timeline = this.timelineRef?.nativeElement;
    const svg = this.svgRef?.nativeElement;
    const base = this.baseRef?.nativeElement;
    const lit = this.litRef?.nativeElement;
    const nodes = this.nodeEls?.map((e) => e.nativeElement) ?? [];
    if (!timeline || !svg || !base || !lit || nodes.length < 2) return;

    const tl = timeline.getBoundingClientRect();
    const w = timeline.clientWidth;
    const h = timeline.clientHeight;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);

    const pts = nodes.map((n) => {
      const r = n.getBoundingClientRect();
      return { x: r.left - tl.left + r.width / 2, y: r.top - tl.top + r.height / 2 };
    });

    // Cubic segments with vertical control handles → smooth S-curve through nodes.
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const my = ((pts[i - 1].y + pts[i].y) / 2).toFixed(1);
      d +=
        ` C ${pts[i - 1].x.toFixed(1)} ${my},` +
        ` ${pts[i].x.toFixed(1)} ${my},` +
        ` ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}`;
    }
    base.setAttribute('d', d);
    lit.setAttribute('d', d);
    const trail = this.trailRef?.nativeElement;
    if (trail) trail.setAttribute('d', d);

    this.litLength = lit.getTotalLength();
    lit.style.strokeDasharray = `${this.litLength}`;
    if (trail) trail.style.strokeDasharray = `${this.trailLen} ${this.litLength}`;
    this.scheduleProgress();
  }

  /** Drive the flowing light from scroll position. */
  private scheduleProgress(): void {
    cancelAnimationFrame(this.rafId);
    this.rafId = requestAnimationFrame(() => {
      const timeline = this.timelineRef?.nativeElement;
      const lit = this.litRef?.nativeElement;
      const trail = this.trailRef?.nativeElement;
      const head = this.headRef?.nativeElement;
      if (!timeline || !lit) return;

      const rect = timeline.getBoundingClientRect();
      const anchor = window.innerHeight * 0.5;
      const progress = Math.max(0, Math.min(1, (anchor - rect.top) / rect.height));
      const len = this.litLength;
      const dHead = len * progress;
      const visible = progress > 0.002;

      lit.style.strokeDashoffset = `${len - dHead}`;

      // Bright tail: a short dash whose leading end rides the comet head.
      if (trail) {
        trail.style.strokeDashoffset = `${this.trailLen - dHead}`;
        trail.style.opacity = visible ? '1' : '0';
      }

      if (head) {
        if (!visible) {
          head.style.opacity = '0';
        } else {
          const p = lit.getPointAtLength(dHead);
          head.setAttribute('cx', `${p.x}`);
          head.setAttribute('cy', `${p.y}`);
          head.style.opacity = '1';
        }
      }
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this.onResize);
    cancelAnimationFrame(this.rafId);
  }
}
