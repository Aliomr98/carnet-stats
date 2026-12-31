import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailMatchDemo } from "@/components/demo/detail-match-demo";
import { matchs } from "@/lib/demo/donnees";

// Les 6 matchs de la démo sont connus d'avance : pages préparées à la
// construction
export function generateStaticParams() {
  return matchs.map((match) => ({ id: String(match.id) }));
}

export default function MatchDemoPage({
  params,
}: PageProps<"/demo/matchs/[id]">) {
  return (
    <Suspense fallback={<p className="text-muted-foreground">Chargement…</p>}>
      <Match params={params} />
    </Suspense>
  );
}

async function Match({
  params,
}: Pick<PageProps<"/demo/matchs/[id]">, "params">) {
  const { id } = await params;
  const match = matchs.find((m) => String(m.id) === id);

  if (!match) {
    notFound();
  }

  return <DetailMatchDemo matchId={match.id} />;
}
