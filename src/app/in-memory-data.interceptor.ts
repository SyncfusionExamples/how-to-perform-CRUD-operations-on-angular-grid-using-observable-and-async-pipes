import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpResponse
} from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { ProductDataService } from './product-data.service';
import { ProductModel } from './product-model';

@Injectable()
export class InMemoryDataInterceptor implements HttpInterceptor {
  private products: ProductModel[] = [];

  constructor(private dataService: ProductDataService) {
    const db = this.dataService.createDb();
    this.products = db.products;
    console.log('InMemoryDataInterceptor initialized with products:', this.products);
  }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const { url, method, body } = request;
    console.log('Intercepting request:', method, url);

    // Handle GET requests
    if (method === 'GET' && url.includes('api/products')) {
      console.log('GET request intercepted, returning products:', this.products);
      return of(new HttpResponse({ status: 200, body: this.products })).pipe(delay(100));
    }

    // Handle POST requests (Add)
    if (method === 'POST' && url.includes('api/products')) {
      console.log('POST request intercepted, adding product:', body);
      const newProduct = { ...body, id: this.getNextId() };
      this.products.push(newProduct);
      return of(new HttpResponse({ status: 201, body: newProduct })).pipe(delay(100));
    }

    // Handle PUT requests (Update)
    if (method === 'PUT' && url.includes('api/products')) {
      console.log('PUT request intercepted, updating product:', body);
      const index = this.products.findIndex(p => p.id === body.id);
      if (index > -1) {
        this.products[index] = body;
      }
      return of(new HttpResponse({ status: 200, body })).pipe(delay(100));
    }

    // Handle DELETE requests
    if (method === 'DELETE' && url.includes('api/products')) {
      console.log('DELETE request intercepted for URL:', url);
      const id = this.extractIdFromUrl(url);
      this.products = this.products.filter(p => p.id !== id);
      return of(new HttpResponse({ status: 200, body: { success: true } })).pipe(delay(100));
    }

    // Pass through all other requests
    console.log('Request not intercepted, passing through:', url);
    return next.handle(request);
  }

  private getNextId(): number {
    return this.products.length > 0
      ? Math.max(...this.products.map(p => p.id)) + 1
      : 1;
  }

  private extractIdFromUrl(url: string): number {
    const parts = url.split('/');
    return parseInt(parts[parts.length - 1], 10);
  }
}
