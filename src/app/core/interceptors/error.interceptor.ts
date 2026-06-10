import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface HttpErrorInfo {
  status: number;
  message: string;
}

export const errorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const message =
        error.error?.mensaje ??
        error.error?.message ??
        error.message ??
        'Ocurrió un error al procesar la solicitud.';

      return throwError(() => ({ status: error.status, message } satisfies HttpErrorInfo));
    })
  );
