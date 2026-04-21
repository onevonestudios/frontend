import type { JsonLdObject } from "@/lib/seo";

type Props = {
  data: JsonLdObject | JsonLdObject[];
};

/**
 * Injects one or more JSON-LD blocks into the document `<head>`.
 * Use in server layouts and pages — never in client components.
 */
export function JsonLd({ data }: Props) {
  const schemas = Array.isArray(data) ? data : [data];
  return (
    <>
      {schemas.map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: trusted, server-generated JSON-LD
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
    </>
  );
}
