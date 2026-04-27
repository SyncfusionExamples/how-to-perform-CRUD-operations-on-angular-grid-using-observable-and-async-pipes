import { Injectable } from '@angular/core';
import { Subject, Observable, BehaviorSubject } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { DataStateChangeEventArgs, DataSourceChangedEventArgs } from '@syncfusion/ej2-angular-grids';
import { ProductModel } from './product-model';
import { map, tap, switchMap } from 'rxjs/operators';

const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
  providedIn: 'root'
})
export class ProductStoreService extends Subject<DataStateChangeEventArgs> {

  apiurl = 'api/products';
  private stateSubject = new Subject<any>();

  constructor(private http: HttpClient) { 
    super();
    console.log('ProductStoreService initialized');
    
    // When state changes, fetch new data
    this.stateSubject.pipe(
      tap(state => console.log('State changed:', state)),
      switchMap(state => this.getProducts(state)),
      tap(result => console.log('About to emit result:', result))
    ).subscribe(
      result => {
        console.log('Emitting through Subject.next():', result);
        super.next(result as DataStateChangeEventArgs);
      },
      error => {
        console.error('Error in state subscription:', error);
      }
    );
  }

  public execute(state: any): void {
    console.log('execute() called with state:', state);
    this.stateSubject.next(state);
  }

  getProducts(state?: any): Observable<any> {
    console.log('getProducts() called with state:', state);
    return this.http.get<ProductModel[]>(this.apiurl).pipe(
      tap(response => console.log('HTTP response received:', response)),
      map((response: any) => {
        const result = {
          result: state && state.take > 0 ? response.slice(0, state.take) : response,
          count: response.length
        };
        console.log('Mapped result:', result);
        return result;
      })
    ); 
  }

  addRecord(state: DataSourceChangedEventArgs): Observable<ProductModel> {
    console.log('addRecord() called with state:', state);
    return this.http.post<ProductModel>(this.apiurl, state.data, httpOptions);
  }

  updateRecord(state: DataSourceChangedEventArgs): Observable<any> {
    console.log('updateRecord() called with state:', state);
    return this.http.put(this.apiurl, state.data, httpOptions);
  }

  deleteRecord(state: DataSourceChangedEventArgs): Observable<ProductModel> {
    console.log('deleteRecord() called with state:', state);
    const id = state.data[0].id;
    const url = `${this.apiurl}/${id}`;

    return this.http.delete<ProductModel>(url, httpOptions);
  }
}
