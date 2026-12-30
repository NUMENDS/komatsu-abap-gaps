import { isProduction } from '@/config/tenant-config.js';
import { ProductionGuardError, WriteDisabledError } from '@/types/errors.js';
import type { TenantConfig } from '@/types/tenant-config.js';

export function assertProductionConfirmed(config: TenantConfig, allowProduction: boolean | undefined): void {
    if (isProduction(config) && allowProduction !== true) {
        throw new ProductionGuardError('Mutation blocked on production tenant. Pass allowProduction: true to proceed.');
    }
}

export function assertMutationAllowed(config: TenantConfig, allowProduction: boolean | undefined): void {
    if (config.writeEnabled !== true) {
        throw new WriteDisabledError('Write operations are disabled. Set CPI_WRITE_ENABLED=true to allow mutations.');
    }
    assertProductionConfirmed(config, allowProduction);
}
