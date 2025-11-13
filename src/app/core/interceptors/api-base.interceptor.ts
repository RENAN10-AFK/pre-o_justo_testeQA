import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpRequest
} from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';

const BASE_URL = 'https://jsonplaceholder.typicode.com';

export function apiBaseInterceptor(
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> {

  const apiReq = req.clone({
    url: req.url.startsWith('http') ? req.url : `${BASE_URL}${req.url}`,
  });

  return next(apiReq).pipe(
    catchError((error: HttpErrorResponse) => {
      console.error('[API ERROR]', error.message);
      return throwError(() => error);
    })
  );
}

