export function birthdayUnlocked() {
  const birthday = process.env.BIRTHDAY_DATE || "2027-01-03";
  const cairoDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  return cairoDate >= birthday;
}
