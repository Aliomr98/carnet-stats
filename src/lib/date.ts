// played_on est une date sans heure ("2026-11-15"). new Date() la lit à minuit
// UTC : on formate aussi en UTC, pour ne jamais afficher la veille.
const format = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "long",
  timeZone: "UTC",
});

export function formatDate(date: string) {
  return format.format(new Date(date));
}
