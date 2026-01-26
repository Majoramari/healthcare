/*
  prisma.js

  Purpose:
  - Initializes and exports a singleton Prisma client instance.
  - Uses the Postgres adapter to connect via `DATABASE_URL`.
*/

import { PrismaPg } from "@prisma/adapter-pg";
import env from "../config/env.js";
import { PrismaClient } from "../generated/prisma/client.ts";

/**
 * Prisma adapter configured for Postgres using the validated `DATABASE_URL`.
 */
const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });

/**
 * Singleton Prisma client used throughout the server.
 */
const prisma = new PrismaClient({ adapter });

export default prisma;
