export interface DiscountSchedule {
  status: string;
  startDate?: string | null;
  expiryDate?: string | null;
  used?: number | null;
  maxUses?: number | null;
}

function parseDateValue(value?: string | null): Date | null {
  if (!value || value === "Ongoing" || value === "Never") return null;
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    return new Date(Number(y), Number(m) - 1, Number(d));
  }
  const parsed = new Date(value);
  return isNaN(parsed.getTime()) ? null : parsed;
}

function parseStartOfDay(value?: string | null): Date | null {
  const parsed = parseDateValue(value);
  if (!parsed) return null;
  parsed.setHours(0, 0, 0, 0);
  return parsed;
}

function parseEndOfDay(value?: string | null): Date | null {
  const parsed = parseDateValue(value);
  if (!parsed) return null;
  parsed.setHours(23, 59, 59, 999);
  return parsed;
}

export function checkDiscountAvailability(
  discount: DiscountSchedule,
  now: Date = new Date()
): { available: boolean; reason?: string } {
  if (discount.status === "Expired") {
    return { available: false, reason: "is disabled or expired." };
  }

  if (discount.status === "Scheduled") {
    const start = parseStartOfDay(discount.startDate);
    if (!start) {
      return { available: false, reason: "is scheduled and not active yet." };
    }
    if (now < start) {
      return { available: false, reason: `starts on ${discount.startDate}.` };
    }
  } else if (discount.status === "Active") {
    const start = parseStartOfDay(discount.startDate);
    if (start && now < start) {
      return { available: false, reason: `starts on ${discount.startDate}.` };
    }
  } else {
    return { available: false, reason: "is no longer active." };
  }

  const expiry = parseEndOfDay(discount.expiryDate);
  if (expiry && now > expiry) {
    return { available: false, reason: "has expired." };
  }

  if (discount.maxUses && (discount.used || 0) >= discount.maxUses) {
    return { available: false, reason: "has reached its maximum usage limit." };
  }

  return { available: true };
}
