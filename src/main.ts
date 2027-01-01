import 'zone.js';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideHotToastConfig } from '@ngneat/hot-toast';
import { AppComponent } from './app.component';
import { loadConfig } from './config';

async function main() {
  await loadConfig();
  await bootstrapApplication(AppComponent, {
    providers: [
      provideAnimations(),
      provideHotToastConfig({ theme: 'snackbar', position: 'bottom-center', duration: 3500 })
    ]
  });
}

main().catch(console.error);
