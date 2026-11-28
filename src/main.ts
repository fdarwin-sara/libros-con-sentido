import { provideHttpClient } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import { HomeComponent } from './app/components/home/home.component';

bootstrapApplication(HomeComponent, { providers: [provideHttpClient()] }).catch(console.error);