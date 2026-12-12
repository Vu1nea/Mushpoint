import { migrate } from './migrate';
import { assertDatabaseTls } from './tls';

const url = process.env.MIGRATE_DATABASE_URL;
if (!url) {
  console.error('MIGRATE_DATABASE_URL is required');
  process.exit(1);
}
try {
  assertDatabaseTls(url, 'MIGRATE_DATABASE_URL');
} catch (err) {
  console.error((err as Error).message);
  process.exit(1);
}
migrate(url, process.env.MUSHPOINT_APP_PASSWORD).then(
  () => console.log('migrations applied'),
  (err) => {
    console.error(err);
    process.exit(1);
  }
);
