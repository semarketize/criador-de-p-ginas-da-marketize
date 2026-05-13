import { Helmet } from "react-helmet-async";

interface PageHeadProps {
  title: string;
  description: string;
  path?: string;
  noindex?: boolean;
}

const SITE_NAME = "Construtor de Sites da Marketize";

export function PageHead({ title, description, path = "/", noindex = false }: PageHeadProps) {
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} — ${SITE_NAME}`;
  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={path} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={path} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      {noindex && <meta name="robots" content="noindex,nofollow" />}
    </Helmet>
  );
}
