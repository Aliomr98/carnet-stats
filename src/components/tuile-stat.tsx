import { Card, CardContent } from "@/components/ui/card";

// Tuile de stat (docs/design-system.md) : petit label, très grand chiffre
export function TuileStat({
  libelle,
  valeur,
}: {
  libelle: string;
  valeur: number;
}) {
  return (
    <Card className="ring-border">
      <CardContent>
        <p className="text-sm font-medium text-muted-foreground uppercase">
          {libelle}
        </p>
        <p className="font-heading text-5xl leading-none font-bold text-primary tabular-nums">
          {valeur}
        </p>
      </CardContent>
    </Card>
  );
}
