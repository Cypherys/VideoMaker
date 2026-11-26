import { type AppConfig, ConfigError, loadConfig } from '../config';

/** 設定を読み込む。検証に失敗したら起動しない（6.3） */
export const loadConfigOrExit = (): AppConfig => {
  try {
    return loadConfig(process.env);
  } catch (e) {
    if (e instanceof ConfigError) {
      console.error(e.message);
      process.exit(1);
    }
    throw e;
  }
};

/**
 * 終了の合図（SIGTERM / SIGINT）で一度だけ handler を呼ぶ。2回目の合図では即時に終了する。
 */
export const onShutdownSignal = (handler: (signal: NodeJS.Signals) => Promise<void>): void => {
  let shuttingDown = false;
  const listener = (signal: NodeJS.Signals) => {
    if (shuttingDown) {
      process.exit(1);
    }
    shuttingDown = true;
    handler(signal).then(
      () => process.exit(0),
      (e) => {
        console.error('shutdown failed', e);
        process.exit(1);
      },
    );
  };
  process.on('SIGTERM', listener);
  process.on('SIGINT', listener);
};
