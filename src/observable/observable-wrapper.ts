import { Observable } from 'rxjs';
import { SingleFlight } from '../core/single-flight';

const defaultInstance = new SingleFlight();

/**
 * Wrapper for Observable-based SingleFlight execution.
 * @param key Unique key
 * @param fn Observable factory
 * @param instance Optional SingleFlight instance
 */
export function singleFlight<T>(key: string, fn: () => Observable<T>, instance: SingleFlight = defaultInstance): Observable<T> {
    return instance.execute(key, fn);
}
