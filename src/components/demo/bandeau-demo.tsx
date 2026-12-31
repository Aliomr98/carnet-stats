// Bandeau discret, en haut de chaque page de la démo
export function BandeauDemo() {
  return (
    <div className="border-b bg-muted">
      <p className="mx-auto w-full max-w-2xl px-4 py-2 text-sm text-muted-foreground">
        Démo avec des données fictives. Rien n&apos;est enregistré.{" "}
        <a
          href="https://ali-omrani-builder.netlify.app/projets/carnet-de-stats"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-primary underline underline-offset-4"
        >
          En savoir plus sur le projet
          <span className="sr-only"> (s&apos;ouvre dans un nouvel onglet)</span>
        </a>
      </p>
    </div>
  );
}
