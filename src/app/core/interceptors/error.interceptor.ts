import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const apiMsg =
        typeof error.error === 'object' && error.error?.['message']
          ? String(error.error['message'])
          : error.message;

      if (error.status === 401 && auth.isAuthenticated() && !req.url.includes('/auth/')) {
        auth.logout(true);
        toast.warning('Session Expired', 'Please sign in again to continue.');
      } else if (error.status === 0) {
        toast.error('Network Error', 'Unable to reach FreshCart servers. Check your connection.');
      }

      return throwError(() => new Error(apiMsg || 'Something went wrong'));
    })
  );
};
