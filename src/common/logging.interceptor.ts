import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
    Inject,
    Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
    constructor(
        @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
    ) { }

    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const request = context.switchToHttp().getRequest();
        const { method, url, ip } = request;
        const userAgent = request.get('user-agent') || '';
        const startTime = Date.now();

        this.logger.log(
            `🌐 ➡️  ${method} ${url} | IP: ${ip}`,
            'HTTP',
        );

        return next.handle().pipe(
            tap(() => {
                const response = context.switchToHttp().getResponse();
                const { statusCode } = response;
                const duration = Date.now() - startTime;

                this.logger.log(
                    `🌐 ⬅️  ${method} ${url} | Status: ${statusCode} | ⏱️  ${duration}ms`,
                    'HTTP',
                );
            }),
            catchError((error) => {
                const duration = Date.now() - startTime;
                this.logger.error(
                    `❌ ${method} ${url} | Status: ${error.status || 500} | ⏱️  ${duration}ms | Error: ${error.message}`,
                    error.stack,
                    'HTTP',
                );
                throw error;
            }),
        );
    }
}
