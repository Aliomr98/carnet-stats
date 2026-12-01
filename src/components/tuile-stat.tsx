import { Card, CardContent } from "@/components/ui/card";

// Tuile de stat (docs/design-system.md) : petit label, très grand chiffre,
// et au besoin une sous-valeur (la moyenne par match)
export function TuileStat({
  libelle,
  valeur,
  sousValeur,
}: {
  libelle: string;
  valeur: number;
  sousValeur?: string;
}) {
  return (
    <Card className="ring-border">
      {/* Marge réduite sur téléphone : à trois tuiles sur 375 px, un total
          à quatre chiffres serait coupé avec 16 px de chaque côté */}
      <CardContent className="px-2 sm:px-4">
        <p className="text-sm font-medium text-muted-foreground uppercase">
          {libelle}
        </p>
        <p className="font-heading text-5xl leading-none font-bold text-primary tabular-nums">
          {valeur}
        </p>
        {sousValeur && (
          <p className="mt-2 text-sm text-muted-foreground tabular-nums">
            {sousValeur}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
