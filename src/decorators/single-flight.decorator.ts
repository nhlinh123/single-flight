import { SingleFlight as SingleFlightClass } from '../core/single-flight';

const globalSingleFlight = new SingleFlightClass();

/**
 * Decorator to apply SingleFlight pattern to a method.
 * Supports both Promise and Observable return types.
 * @param keyPattern Key pattern, e.g., "user-{0}" where {0} is the first argument.
 * @param instance Optional SingleFlight instance to use.
 */
export function SingleFlight(keyPattern: string, instance: SingleFlightClass = globalSingleFlight) {
    return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
        const originalMethod = descriptor.value;

        descriptor.value = function (...args: any[]) {
            const key = formatKey(keyPattern, args);
            return instance.executeAny(key, () => originalMethod.apply(this, args));
        };
        return descriptor;
    };
}

function formatKey(pattern: string, args: any[]): string {
    return pattern.replace(/{(\d+)}/g, (match, index) => {
        const idx = parseInt(index, 10);
        return typeof args[idx] !== 'undefined' ? String(args[idx]) : match;
    });
}
