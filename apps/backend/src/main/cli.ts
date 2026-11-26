import { parseArgs } from 'node:util';
import { RESET_PURPOSES, createUserSchema, emailSchema } from '@app/shared';
import { z } from 'zod';
import { createCliContainer } from '../di/cli';
import { loadConfigOrExit } from './bootstrap';

/**
 * 管理用コマンド。
 *   db:migrate                                         マイグレーションを適用する
 *   create-admin --email <email> --name <表示名>       最初の管理者を作成し、設定用 URL を表示する
 *   issue-setup-link --email <email> --purpose <reset_password|reset_passkey>
 *                                                      設定用 URL を発行して表示する
 *   send-test-mail --email <email>                     テストメールの送信を登録する（送るのは worker）
 */
const USAGE = `usage:
  cli db:migrate
  cli create-admin --email <email> --name <display name>
  cli issue-setup-link --email <email> --purpose <${RESET_PURPOSES.join('|')}>
  cli send-test-mail --email <email>`;

const [command, ...rest] = process.argv.slice(2);
const { values } = parseArgs({
  args: rest,
  options: {
    email: { type: 'string' },
    name: { type: 'string' },
    purpose: { type: 'string' },
  },
  strict: true,
});

const fail = (message: string): never => {
  console.error(message);
  process.exit(1);
};

const config = loadConfigOrExit();
const container = createCliContainer(config);

const run = async (): Promise<void> => {
  switch (command) {
    case 'db:migrate': {
      await container.migrate();
      console.log('migrations applied');
      return;
    }
    case 'create-admin': {
      const parsed = createUserSchema
        .pick({ email: true, displayName: true })
        .safeParse({ email: values.email, displayName: values.name });
      if (!parsed.success) fail(`invalid input\n${USAGE}`);
      const result = await container.createAdmin(parsed.data!);
      if (!result.ok) fail(`failed: ${result.error.type}`);
      if (result.ok) {
        console.log(`admin created: ${result.value.user.email}`);
        console.log(`setup URL (expires ${result.value.setupLink.expiresAt.toISOString()}):`);
        console.log(result.value.setupLink.url);
      }
      return;
    }
    case 'issue-setup-link': {
      const parsed = z
        .object({ email: emailSchema, purpose: z.enum(RESET_PURPOSES) })
        .safeParse({ email: values.email, purpose: values.purpose });
      if (!parsed.success) fail(`invalid input\n${USAGE}`);
      const result = await container.issueSetupLink(parsed.data!);
      if (!result) fail('user not found');
      if (result && !result.ok) fail(`failed: ${result.error.type}`);
      if (result?.ok) {
        console.log(`setup URL (expires ${result.value.expiresAt.toISOString()}):`);
        console.log(result.value.url);
      }
      return;
    }
    case 'send-test-mail': {
      const parsed = emailSchema.safeParse(values.email);
      if (!parsed.success) fail(`invalid input\n${USAGE}`);
      const result = await container.sendTestMail(parsed.data!);
      if (!result.ok) fail('mail is disabled (set MAIL_TRANSPORT)');
      if (result.ok) console.log(`mail job registered: ${result.value.jobId}`);
      return;
    }
    default:
      fail(USAGE);
  }
};

try {
  await container.context.run({ requestId: `cli-${container.ids.generate()}` }, run);
} catch (e) {
  container.logger.error('cli command failed', { command, err: e });
  process.exitCode = 1;
} finally {
  await container.close();
}
