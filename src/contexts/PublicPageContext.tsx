import { createContext, useContext, ReactNode } from 'react';

const PublicPageContext = createContext<{ pageId: string | null }>({ pageId: null });

export function PublicPageProvider({ pageId, children }: { pageId: string; children: ReactNode }) {
  return <PublicPageContext.Provider value={{ pageId }}>{children}</PublicPageContext.Provider>;
}

export function usePublicPageId(): string | null {
  return useContext(PublicPageContext).pageId;
}
