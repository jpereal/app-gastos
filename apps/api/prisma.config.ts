import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export default {
  migrations: {
    seed: 'ts-node prisma/seed.ts',
  },
};
