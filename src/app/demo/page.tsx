import { ListeMatchsDemo } from "@/components/demo/liste-matchs-demo";

// Équivalent de /matchs pour la démo
export default function DemoPage() {
  return (
    <>
      <h1 className="mb-3 font-heading text-3xl font-semibold uppercase">
        Matchs
      </h1>
      <ListeMatchsDemo />
    </>
  );
}
