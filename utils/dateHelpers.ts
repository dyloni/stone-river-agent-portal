// utils/dateHelpers.ts

export const isToday = (someDate: Date): boolean => {
  const today = new Date();
  return someDate.getDate() === today.getDate() &&
    someDate.getMonth() === today.getMonth() &&
    someDate.getFullYear() === today.getFullYear();
};

export const isThisWeek = (someDate: Date): boolean => {
  const today = new Date();
  // Set to the beginning of the week (Sunday)
  const firstDayOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
  firstDayOfWeek.setHours(0, 0, 0, 0);

  // Set to the end of the week (Saturday)
  const lastDayOfWeek = new Date(firstDayOfWeek);
  lastDayOfWeek.setDate(lastDayOfWeek.getDate() + 6);
  lastDayOfWeek.setHours(23, 59, 59, 999);

  return someDate >= firstDayOfWeek && someDate <= lastDayOfWeek;
};

export const isThisMonth = (someDate: Date): boolean => {
  const today = new Date();
  return someDate.getMonth() === today.getMonth() &&
    someDate.getFullYear() === today.getFullYear();
};
