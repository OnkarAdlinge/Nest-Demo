import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { Response } from 'express';

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<
  T,
  { status: number; success: boolean; data: T }
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<{ status: number; success: boolean; data: T }> {
    // ✅ Cast the HTTP context and response properly
    const ctx = context.switchToHttp();
    const response = ctx.getResponse<Response>();

    return next.handle().pipe(
      // Force actual HTTP status 200
      tap(() => response.status(200)),
      map((data: T) => ({
        status: 200,
        success: true,
        data,
      })),
    );
  }
}
