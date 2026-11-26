import { summarizeConfig } from '../config';
import { createWorkerContainer } from '../di/worker';
import { loadConfigOrExit, onShutdownSignal } from './bootstrap';

const config = loadConfigOrExit();
const container = await createWorkerContainer(config);
const { logger } = container;

await container.start();
logger.info('worker started', { config: summarizeConfig(config) });

/**
 * 新しいジョブの取得を止め、実行中のジョブの完了を待ってから DB の接続を閉じる（6.11）。
 * 待つ時間の上限は WORKER_SHUTDOWN_TIMEOUT_SECONDS。docker-compose の stop_grace_period はこれより長くする。
 */
onShutdownSignal(async (signal) => {
  logger.info('worker stopping', { reason: signal });
  await container.stop();
  logger.info('worker stopped', { reason: signal });
});
