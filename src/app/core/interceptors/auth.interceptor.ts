import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { inject } from "@angular/core";
import { AuthService } from "../services/auth.service";

export const authInterceptor: HttpInterceptorFn =
  (request, next) => {

    const authService = inject(AuthService);
    const router = inject(Router);
    const token = authService.obtenerToken();

    const esAuth =
      request.url.includes('/auth/');

    if (token && !esAuth) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }

    return next(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401 && !esAuth) {
          authService.logout();
          router.navigate(['/auth/login']);
        }
        return throwError(() => error);
      })
    );
  };