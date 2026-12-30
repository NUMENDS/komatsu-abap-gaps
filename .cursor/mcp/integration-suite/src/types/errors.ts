export class CpiError extends Error {
    constructor(message: string) {
        super(message);
        this.name = new.target.name;
    }
}

export class ConfigError extends CpiError {}

export class AuthError extends CpiError {}

export class ODataError extends CpiError {
    constructor(
        message: string,
        public readonly status: number
    ) {
        super(message);
    }
}

export class ProductionGuardError extends CpiError {}

export class WriteDisabledError extends CpiError {}

export class ApprovalError extends CpiError {}
