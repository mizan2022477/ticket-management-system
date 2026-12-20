import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';

import type { Request, Response } from 'express';
import { ApiError, ApiResponse } from '../interfaces/api.response.interface.js';


@Catch()
@Injectable()
export class HttpExceptionFilter implements ExceptionFilter {

  catch(exception: unknown, host: ArgumentsHost): void {

    const context = host.switchToHttp();

    const request = context.getRequest<Request>();
    const response = context.getResponse<Response>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errors: ApiError[] | undefined;

    if (exception instanceof HttpException) {

      statusCode = exception.getStatus();

      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (
        exceptionResponse &&
        typeof exceptionResponse === 'object'
      ) {
        const body = exceptionResponse as Record<string, unknown>;

        if (typeof body.message === 'string') {
          message = body.message;
        } else if (Array.isArray(body.message)) {
          message = 'Validation failed';

          errors = body.message.map((item) => ({
            messages: [String(item)],
          }));
        }

        if (Array.isArray(body.errors)) {
          errors = body.errors as ApiError[];
        }
      }

    } else {
      // Log the actual exception on the server.
      // Do not expose internal error details to API clients.
      console.error(exception);
    }

    const errorResponse: ApiResponse<null> = {
      success: false,
      statusCode,
      message,
      ...(errors ? { errors } : {}),
      timestamp: new Date().toISOString(),
      path: request.originalUrl,
    };

    response.status(statusCode).json(errorResponse);
  }
}