export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    const normalized = vercelProd.startsWith("http")
      ? vercelProd
      : `https://${vercelProd}`;
    return normalized.replace(/\/+$/, "");
  }

  const vercelPreview = process.env.VERCEL_URL?.trim();
  if (vercelPreview) {
    const normalized = vercelPreview.startsWith("http")
      ? vercelPreview
      : `https://${vercelPreview}`;
    return normalized.replace(/\/+$/, "");
  }

  return "http://localhost:3000";
}
