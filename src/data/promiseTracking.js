export const promiseStatuses = [
  { id: "PENDING", name: "Pending" },
  { id: "IN_PROGRESS", name: "In progress" },
  { id: "FULFILLED", name: "Fulfilled" },
  { id: "MISSED", name: "Missed" },
  { id: "CANCELLED", name: "Cancelled" },
];

export const promiseTypes = [
  { id: "ONE_TIME", name: "One-time promise" },
  { id: "CONTINUOUS", name: "Continuous promise" },
];

export const recurrenceFrequencies = [
  { id: "DAILY", name: "Daily" },
  { id: "WEEKLY", name: "Weekly" },
  { id: "MONTHLY", name: "Monthly" },
];

export const promisePriorities = [
  { id: "LOW", name: "Low" },
  { id: "MEDIUM", name: "Medium" },
  { id: "HIGH", name: "High" },
];

export const statusBadgeClasses = {
  PENDING: "bg-[#fff0dc] text-[#9b6433]",
  IN_PROGRESS: "bg-[#e6e0ff] text-[#5142a2]",
  FULFILLED: "bg-[#e1f4e9] text-[#357450]",
  MISSED: "bg-[#fff0ed] text-[#b45750]",
  CANCELLED: "bg-[#fff0ed] text-[#b45750]",
};

export const priorityBadgeClasses = {
  LOW: "bg-[#e1f4e9] text-[#357450]",
  MEDIUM: "bg-[#efecff] text-[#6553bf]",
  HIGH: "bg-[#fff0dc] text-[#9b6433]",
};

export function dateInputValue(value) {
  if (!value) return "";
  const dateOnly = String(value).match(/^\d{4}-\d{2}-\d{2}/);
  if (dateOnly) return dateOnly[0];
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function dateToApiValue(value) {
  return value || null;
}

export function formatPromiseDate(value) {
  if (!value) return "Not set";
  const dateOnly = String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const date = dateOnly
    ? new Date(
        Number(dateOnly[1]),
        Number(dateOnly[2]) - 1,
        Number(dateOnly[3]),
      )
    : new Date(value);
  if (Number.isNaN(date.getTime())) return "Not set";
  return date.toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function trackingLabel(value) {
  return value
    ? value
        .toLowerCase()
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase())
    : "Pending";
}
