import { Module } from '@nestjs/common';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import * as path from 'path';

const logDir = 'logs';

export const winstonConfig = {
    transports: [
        // Console logging for development
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.timestamp({ format: 'HH:mm:ss' }),
                winston.format.colorize({ all: true }),
                winston.format.printf(({ timestamp, level, message, context, trace }) => {
                    const ctx = context ? `[${context}]` : '[App]';
                    return `${timestamp} ${ctx.padEnd(25)} ${level}: ${message}${trace ? `\n${trace}` : ''}`;
                }),
            ),
        }),
        // Error logs
        new winston.transports.File({
            filename: path.join(logDir, 'error.log'),
            level: 'error',
            format: winston.format.combine(
                winston.format.timestamp(),
                winston.format.json(),
            ),
            maxsize: 5242880, // 5MB
            maxFiles: 5,
        }),
        // Combined logs
        new winston.transports.File({
            filename: path.join(logDir, 'combined.log'),
            format: winston.format.combine(
                winston.format.timestamp(),
                winston.format.json(),
            ),
            maxsize: 5242880, // 5MB
            maxFiles: 5,
        }),
    ],
};

@Module({
    imports: [WinstonModule.forRoot(winstonConfig)],
    exports: [WinstonModule],
})
export class LoggerModule { }
