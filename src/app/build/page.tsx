import { getProducts } from "@/lib/products";
import { auth } from "@/lib/auth";
import { OutfitBuilder } from "@/components/builder/OutfitBuilder";

export default async function BuildPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const addParam = sp.add;
  const initialProductId = Array.isArray(addParam) ? addParam[0] : addParam;

  const [products, session] = await Promise.all([getProducts({ limit: 400 }), auth()]);

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8">
      <div className="mb-8">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink-faint">Outfit builder</p>
        <h1 className="mt-1 font-display text-4xl">Mix every brand.</h1>
        <p className="mt-2 max-w-lg text-sm text-ink-soft">
          Drag pieces onto the canvas — or tap the plus icon — to build a look. Prada, Zara,
          Nike, whatever works.
        </p>
      </div>

      <OutfitBuilder
        products={products}
        authenticated={Boolean(session?.user?.id)}
        initialProductId={initialProductId}
      />
    </div>
  );
}
