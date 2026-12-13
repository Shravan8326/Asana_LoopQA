import 'dotenv/config';

/**
 * Runtime settings. Values come from the environment (or a local .env file);
 * the defaults are the public demo values given in the assignment brief.
 */
export const env = {
  baseURL: process.env.BASE_URL ?? 'https://create-asana-like-pr-39y5.bolt.host/',
  username: process.env.APP_USERNAME ?? 'admin',
  password: process.env.APP_PASSWORD ?? 'password123',
};
