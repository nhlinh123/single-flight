import { Observable, defer, finalize, shareReplay } from 'rxjs';

/**
 * SingleFlight pattern implementation for Promise and Observable.
 * Prevents duplicate in-flight requests for the same key.
 */
export class SingleFlight {
    private operations = new Map<string, Promise<any> | Observable<any>>();

    /**
     * Execute a Promise-based operation with deduplication.
     * @param key Unique key for the operation
     * @param fn Factory function that returns a Promise
     */
    executeAsync<T>(key: string, fn: () => Promise<T>): Promise<T> {
        if (this.operations.has(key)) {
            return this.operations.get(key) as Promise<T>;
        }

        const promise = fn().finally(() => {
            // Ensure we are removing the correct operation
            if (this.operations.get(key) === promise) {
                this.operations.delete(key);
            }
        });

        this.operations.set(key, promise);
        return promise;
    }

    /**
     * Execute an Observable-based operation with deduplication.
     * @param key Unique key for the operation
     * @param fn Factory function that returns an Observable
     */
    execute<T>(key: string, fn: () => Observable<T>): Observable<T> {
        return defer(() => {
            if (this.operations.has(key)) {
                return this.operations.get(key) as Observable<T>;
            }

            const obs$ = fn().pipe(
                finalize(() => {
                    if (this.operations.get(key) === obs$) {
                        this.operations.delete(key);
                    }
                }),
                shareReplay({ bufferSize: 1, refCount: true })
            );

            this.operations.set(key, obs$);
            return obs$;
        });
    }

    /**
     * Check if an operation is currently in-flight.
     */
    has(key: string): boolean {
        return this.operations.has(key);
    }

    /**
     * Execute an operation where the return type (Promise or Observable) is not known in advance.
     * Useful for decorators.
     */
    executeAny(key: string, fn: () => any): any {
        if (this.operations.has(key)) {
            return this.operations.get(key);
        }

        const result = fn();

        if (result instanceof Promise) {
            const promise = result.finally(() => {
                if (this.operations.get(key) === promise) {
                    this.operations.delete(key);
                }
            });
            this.operations.set(key, promise);
            return promise;
        }

        if (result instanceof Observable) {
            const obs$ = result.pipe(
                finalize(() => {
                    if (this.operations.get(key) === obs$) {
                        this.operations.delete(key);
                    }
                }),
                shareReplay({ bufferSize: 1, refCount: true })
            );
            this.operations.set(key, obs$);
            return obs$;
        }

        return result;
    }
}
