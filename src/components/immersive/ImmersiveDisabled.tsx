import { withBasePath } from "@/lib/base-path";

/**
 * Rendered on `/immersive` when NEXT_PUBLIC_HIDE_3D is true. Sends the visitor
 * back to the normal site with a meta refresh (works without JavaScript) and
 * never loads any 3D code.
 */
export default function ImmersiveDisabled() {
  const target = withBasePath("/");
  return (
    <>
      <meta httpEquiv="refresh" content={`0; url=${target}`} />
      <p className="p-6 text-sm text-muted-foreground">
        <a href={target} className="underline">
          Home
        </a>
      </p>
    </>
  );
}
