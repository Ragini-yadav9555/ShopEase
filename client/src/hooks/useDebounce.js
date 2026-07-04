import { useState, useEffect } from "react";

/**
 * Debounces a value by the specified delay.
 * Useful for delaying search queries until the user stops typing.
 *
 * @param {any} value - The value to debounce
 * @param {number} delay - Milliseconds to wait (default 400ms)
 * @returns {any} The debounced value
 */
const useDebounce = (value, delay = 400) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
};

export default useDebounce;
