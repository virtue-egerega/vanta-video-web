export const PASSWORD_MIN_LENGTH = 8;
export const CODE_LENGTH = 6;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateName(value: string): string | undefined {
  if (!value.trim()) return "Enter your full name.";
  if (value.trim().length > 100) return "Name must be 100 characters or fewer.";
}

export function validateEmail(value: string): string | undefined {
  if (!value.trim()) return "Enter your email address.";
  if (!EMAIL_PATTERN.test(value.trim())) return "Enter a valid email address.";
}

export function validatePassword(value: string): string | undefined {
  if (!value) return "Enter a password.";
  if (value.length < PASSWORD_MIN_LENGTH)
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`;
}

export function validateCode(value: string): string | undefined {
  if (!new RegExp(`^\\d{${CODE_LENGTH}}$`).test(value.trim()))
    return `Enter the ${CODE_LENGTH}-digit code from your email.`;
}

/** Removes undefined entries so an empty object means "no errors". */
export function collectErrors(
  errors: Record<string, string | undefined>,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(errors).filter((entry): entry is [string, string] => Boolean(entry[1])),
  );
}
