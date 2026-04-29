/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly SESSION_SECRET?: string;
  readonly ADMIN_PASSWORD?: string;
  readonly ADMIN_PASSWORD_HASH?: string;
  readonly DATABASE_URL?: string;
}

declare namespace App {
  interface Locals {
    isAdmin?: boolean;
  }
}
