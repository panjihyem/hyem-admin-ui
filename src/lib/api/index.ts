/**
 * API barrel export — re-exports all domain modules.
 *
 * Usage:
 *   import { getPageData, searchAudit, ApiError } from '$lib/api';
 *
 * Or import from specific domains for better tree-shaking:
 *   import { searchAudit } from '$lib/api/audit';
 */

export { ApiError, request, postForm, getPageData } from './client';
export type { PageData } from './client';

export * from './providers';
export * from './costs';
export * from './audit';
export * from './extensions';
export * from './channels';
export * from './graph';
export * from './workflows';
export * from './performance';
export * from './system';
export * from './agents';
export * from './smarthome';
