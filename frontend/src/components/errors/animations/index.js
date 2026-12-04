import { BadRequest400 } from './BadRequest400';
import { Unauthorized401 } from './Unauthorized401';
import { Forbidden403 } from './Forbidden403';
import { NotFound404 } from './NotFound404';
import { RequestTimeout408 } from './RequestTimeout408';
import { TooManyRequests429 } from './TooManyRequests429';
import { ServerError500 } from './ServerError500';
import { BadGateway502 } from './BadGateway502';
import { ServiceUnavailable503 } from './ServiceUnavailable503';
import { GatewayTimeout504 } from './GatewayTimeout504';

export const ERROR_ANIMATIONS = {
  400: BadRequest400,
  401: Unauthorized401,
  403: Forbidden403,
  404: NotFound404,
  408: RequestTimeout408,
  429: TooManyRequests429,
  500: ServerError500,
  502: BadGateway502,
  503: ServiceUnavailable503,
  504: GatewayTimeout504,
};

export function getErrorAnimationComponent(statusCode) {
  const code = Number(statusCode);
  return ERROR_ANIMATIONS[code] || ServerError500;
}

export {
  BadRequest400,
  Unauthorized401,
  Forbidden403,
  NotFound404,
  RequestTimeout408,
  TooManyRequests429,
  ServerError500,
  BadGateway502,
  ServiceUnavailable503,
  GatewayTimeout504,
};
