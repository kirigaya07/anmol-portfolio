import { MapCacheService } from '../../services/map-cache-service.service';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-maps',
  standalone: true,
  imports: [],
  templateUrl: './maps.component.html',
  styleUrls: ['./maps.component.css']
})
export class MapsComponent implements OnInit, OnDestroy {

  mapUrl: SafeResourceUrl | null = null;
  mapLoaded = false;
  mapFailed = false;
  private loadTimeout: ReturnType<typeof setTimeout> | null = null;
  readonly fallbackExternalUrl =
    'https://www.google.com/maps?q=Bengaluru,+Karnataka';
  private readonly fallbackEmbedUrl =
    'https://www.openstreetmap.org/export/embed.html?bbox=77.54%2C12.94%2C77.63%2C13.00&marker=12.9716%2C77.5946';

  constructor(private mapCacheService: MapCacheService, private sanitizer: DomSanitizer) { }

  ngOnInit(): void {
    this.loadMapUrl();
  }

  loadMapUrl(): void {
    const cachedUrl = this.mapCacheService.getMapDetails();
    this.mapLoaded = false;
    this.mapFailed = false;

    if (cachedUrl && this.isEmbeddableMapUrl(cachedUrl)) {
      this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(cachedUrl);
    } else {
      this.mapCacheService.setMapDetails(this.fallbackEmbedUrl);
      this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.fallbackEmbedUrl);
    }

    // Cross-origin iframes don't reliably fire (error), so fall back if the
    // map hasn't reported a successful load within a reasonable window.
    this.clearLoadTimeout();
    this.loadTimeout = setTimeout(() => {
      if (!this.mapLoaded) {
        this.mapFailed = true;
      }
    }, 8000);
  }

  private clearLoadTimeout(): void {
    if (this.loadTimeout !== null) {
      clearTimeout(this.loadTimeout);
      this.loadTimeout = null;
    }
  }

  ngOnDestroy(): void {
    this.clearLoadTimeout();
  }

  private isEmbeddableMapUrl(url: string): boolean {
    return url.includes('output=embed') || url.includes('/maps/embed') || url.includes('openstreetmap.org/export/embed.html');
  }

  onMapLoad(): void {
    this.mapLoaded = true;
    this.mapFailed = false;
    this.clearLoadTimeout();
  }

  onMapError(): void {
    this.mapLoaded = false;
    this.mapFailed = true;
  }
}

