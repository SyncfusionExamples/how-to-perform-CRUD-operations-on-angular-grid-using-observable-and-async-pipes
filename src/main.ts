import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { provideHttpClient, withInterceptorsFromDi, HTTP_INTERCEPTORS } from '@angular/common/http';
import { ProductDataService } from './app/product-data.service';
import { InMemoryDataInterceptor } from './app/in-memory-data.interceptor';
import 'zone.js';

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(withInterceptorsFromDi()),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: InMemoryDataInterceptor,
      multi: true
    },
    ProductDataService
  ]
}).catch(err => console.error(err));