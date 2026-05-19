export function normalizeNigerianPhone(input: string): string {
  const cleaned = input.trim().replace(/[\s()-]/g, "");

  if (!cleaned) {
    throw new Error("Phone number is required.");
  }

  if (cleaned.startsWith("+234")) {
    return cleaned;
  }

  if (cleaned.startsWith("234")) {
    return `+${cleaned}`;
  }

  if (cleaned.startsWith("0")) {
    return `+234${cleaned.slice(1)}`;
  }

  throw new Error("Enter a valid Nigerian phone number.");
}

export function isEmail(input: string): boolean {
  return input.includes("@");
}