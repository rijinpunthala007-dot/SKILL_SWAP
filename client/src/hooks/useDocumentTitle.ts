import { useEffect } from 'react';

const BASE_URL = 'https://skilll-swaapp.vercel.app';
const DEFAULT_DESCRIPTION =
  'Exchange practical skills with classmates, one session at a time. Match with verified campus peers, pass quick skill checks, and collaborate via real-time chat and video.';

export function useDocumentTitle(title: string, description?: string) {
  useEffect(() => {
    document.title = title;

    const metaDescription = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (metaDescription) {
      metaDescription.content = description ?? DEFAULT_DESCRIPTION;
    }

    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) {
      const path = window.location.pathname === '/' ? '/' : window.location.pathname;
      canonical.href = `${BASE_URL}${path}`;
    }
  }, [title, description]);
}
