import { useState, useEffect, useCallback, useRef } from 'react';
import { SingleFlight } from '../../core/single-flight';

const globalInstance = new SingleFlight();

export function useSingleFlight<T>(
    key: string,
    fn: () => Promise<T>,
    instance: SingleFlight = globalInstance
) {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<any>(null);

    const fnRef = useRef(fn);
    useEffect(() => {
        fnRef.current = fn;
    }, [fn]);

    const execute = useCallback(() => {
        setLoading(true);
        setError(null);
        instance.executeAsync(key, () => fnRef.current())
            .then(res => {
                setData(res);
                setLoading(false);
            })
            .catch(err => {
                setError(err);
                setLoading(false);
            });
    }, [key, instance]);

    useEffect(() => {
        execute();
    }, [execute]);

    return { data, loading, error, refetch: execute };
}
