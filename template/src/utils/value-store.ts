export interface ValueStore<T> {
  read(): T;
  write(value: T): void;
}

const performDefaultValidation = <T>(
  parsedJson: unknown,
  initialValue: T,
  localStorageKey: string
): T | undefined => {
  if (typeof initialValue === 'number') {
    if (typeof parsedJson === 'number' && isFinite(parsedJson)) {
      return parsedJson as T;
    }
  } else if (typeof parsedJson === typeof initialValue) {
    return parsedJson as T;
  }
  console.warn(
    `Default type validation failed for localStorage key "${localStorageKey}". Expected type compatible with initial value. Got:`,
    typeof parsedJson,
    'Value:',
    parsedJson
  );
  return undefined;
};

const tryParseStoredItem = (
  localStorageKey: string,
  deserialize: (text: string) => unknown
): { parsed?: unknown; error?: boolean } => {
  let storedItem: string | null = null;
  try {
    if (typeof localStorage === 'undefined') {
      console.warn(
        `localStorage is not available. Using initial value for key "${localStorageKey}".`
      );
      return { error: true };
    }
    storedItem = localStorage.getItem(localStorageKey);
  } catch (error) {
    console.warn(
      `Error reading from localStorage key "${localStorageKey}". Using initial value. Error:`,
      error
    );
    return { error: true };
  }

  if (storedItem === null) {
    return { error: false };
  }

  try {
    return { parsed: deserialize(storedItem), error: false };
  } catch (parseError) {
    console.warn(
      `Error parsing JSON from localStorage for key "${localStorageKey}". Removing item. Error:`,
      parseError
    );
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(localStorageKey);
      }
    } catch (e) {
      console.warn(
        `Error removing item from localStorage key "${localStorageKey}" after parse error. Error:`,
        e
      );
    }
    return { error: true };
  }
};

const removeItemAfterValidationFailure = (
  localStorageKey: string,
  reasonPrefix: string,
  parsedJsonForLog?: unknown
) => {
  let logMessage = `${reasonPrefix} for localStorage key "${localStorageKey}".`;
  if (parsedJsonForLog !== undefined) {
    const valueToLog =
      typeof parsedJsonForLog === 'object' || Array.isArray(parsedJsonForLog)
        ? `(type: ${typeof parsedJsonForLog})`
        : parsedJsonForLog;
    logMessage += ` Value: ${valueToLog}`;
  }
  console.warn(`${logMessage}. Removing item.`);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(localStorageKey);
    }
  } catch (e) {
    console.warn(
      `Error removing item from localStorage key "${localStorageKey}" during validation error cleanup. Error:`,
      e
    );
  }
};

const validateParsedItem = <T>(
  parsedJson: unknown,
  initialValue: T,
  localStorageKey: string,
  typeGuard?: (value: unknown) => value is T
): T | undefined => {
  if (typeGuard) {
    if (typeGuard(parsedJson)) {
      return parsedJson as T;
    }
    removeItemAfterValidationFailure(
      localStorageKey,
      'Type guard validation failed',
      parsedJson
    );
    return undefined;
  }

  const validatedByDefault = performDefaultValidation(
    parsedJson,
    initialValue,
    localStorageKey
  );
  if (validatedByDefault !== undefined) {
    return validatedByDefault;
  }

  removeItemAfterValidationFailure(
    localStorageKey,
    'Default validation failed (details in preceding warning)'
  );
  return undefined;
};

export const LocalStorageValueStore = <T>(
  localStorageKey: string,
  initialValue: T,
  typeGuard?: (value: unknown) => value is T,
  serialize: (value: T) => string = JSON.stringify,
  deserialize: (text: string) => unknown = JSON.parse
): ValueStore<T> => {
  const read = (): T => {
    const parseResult = tryParseStoredItem(localStorageKey, deserialize);

    if (parseResult.error) {
      return initialValue;
    }

    if (typeof parseResult.parsed === 'undefined') {
      return initialValue;
    }

    const validatedValue = validateParsedItem(
      parseResult.parsed,
      initialValue,
      localStorageKey,
      typeGuard
    );

    if (validatedValue !== undefined) {
      return validatedValue;
    }

    return initialValue;
  };

  const write = (value: T): void => {
    if (typeof localStorage === 'undefined') {
      throw new Error(
        `localStorage is not available. Cannot write value for key "${localStorageKey}".`
      );
    }

    const stringifiedValue = serialize(value);
    localStorage.setItem(localStorageKey, stringifiedValue);
  };

  return {
    read,
    write,
  };
};

