import 'zone.js';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideAnimations, provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideHotToastConfig } from '@ngneat/hot-toast';
import { AppComponent } from './app.component';
import { config, loadConfig } from './config';

async function main() {
  await loadConfig();
  await bootstrapApplication(AppComponent, {
    providers: [
      config.animations ? provideAnimations() : provideNoopAnimations(),
      provideHotToastConfig({ theme: 'snackbar', position: 'bottom-center', duration: 3500 })
    ]
  });
}

main().catch(console.error);
