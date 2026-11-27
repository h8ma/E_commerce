import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.getToken();

  let cleanReq = req;
  if (req.headers.has('X-Skip-Loader')) {
    cleanReq = req.clone({ headers: req.headers.delete('X-Skip-Loader') });
  }

  if (token && cleanReq.url.includes('ecommerce.routemisr.com')) {
    cleanReq = cleanReq.clone({
      setHeaders: {
        token,
      },
    });
  }

  return next(cleanReq);
};
