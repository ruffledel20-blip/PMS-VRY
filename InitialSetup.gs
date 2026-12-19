/**
 * Retired legacy Administrator allowlist bootstrap.
 *
 * The former initializeFirstAdministrator() implementation wrote the trusted
 * Administrator allowlist without the fresh-database, identity and audit
 * safeguards. It also collided with the first-Administrator database bootstrap
 * in FreshDatabaseAdminBootstrap.gs because Apps Script globals are project-wide.
 *
 * No executable bootstrap entry point is retained in this file. Use only the
 * separately reviewed fresh-database bootstrap after verifying the Apps Script
 * project owner/editor roster and the target database ownership out of band.
 */
