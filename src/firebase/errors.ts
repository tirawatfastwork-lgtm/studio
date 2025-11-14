// src/firebase/errors.ts
export type SecurityRuleContext = {
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete' | 'write';
  requestResourceData?: any;
};

export class FirestorePermissionError extends Error {
  public context: SecurityRuleContext;
  public details: string;

  constructor(context: SecurityRuleContext, serverError?: Error) {
    const message =
      'Firestore permission denied. Check security rules and request context.';
    super(message);
    this.name = 'FirestorePermissionError';
    this.context = context;
    this.details = serverError?.message || 'No additional server details.';
    // Ensure the stack trace is captured correctly
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, FirestorePermissionError);
    }
  }

  toFriendlyString(): string {
    return `Operation '${this.context.operation}' on path '${this.context.path}' was denied.`;
  }

  toJSON() {
    return {
      message: this.message,
      name: this.name,
      context: this.context,
      details: this.details,
      stack: this.stack,
    };
  }
}
