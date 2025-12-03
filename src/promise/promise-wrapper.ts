import { SingleFlight } from '../core/single-flight';

const defaultInstance = new SingleFlight();

/**
 * Wrapper for Promise-based SingleFlight execution.
 * @param key Unique key
 * @param fn Promise factory
 * @param instance Optional SingleFlight instance
 */
export function singleFlightAsync<T>(key: string, fn: () => Promise<T>, instance: SingleFlight = defaultInstance): Promise<T> {
    return instance.executeAsync(key, fn);
}
