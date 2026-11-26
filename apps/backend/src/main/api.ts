import { serve } from '@hono/node-server';
import { summarizeConfig } from '../config';
import { createApiContainer } from '../di/api';
import { loadConfigOrExit, onShutdownSignal } from './bootstrap';

const config = loadConfigOrExit();
const container = await createApiContainer(config);
const { logger } = container;

if (config.env === 'production' && !config.auth.cookie.secure) {
  logger.warn('SESSION_COOKIE_SECURE is false in production; use only for local HTTP');
}

const server = serve(
  { fetch: container.app.fetch, hostname: config.http.host, port: config.http.port },
  (info) => logger.info('api started', { port: info.port, config: summarizeConfig(config) }),
);

/**
 * 新しいリクエストの受け付けを止め、処理中のリクエストを終えてから DB の接続を閉じる（6.11）。
 */
onShutdownSignal(async (signal) => {
  logger.info('api stopping', { reason: signal });
  await new Promise<void>((resolve) => {
    const timer = setTimeout(() => {
      logger.warn('force closing remaining connections');
      if ('closeAllConnections' in server) server.closeAllConnections();
      resolve();
    }, config.http.shutdownTimeoutMs);
    server.close(() => {
      clearTimeout(timer);
      resolve();
    });
  });
  await container.close();
  logger.info('api stopped', { reason: signal });
});
