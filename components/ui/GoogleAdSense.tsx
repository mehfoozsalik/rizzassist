import Script from "next/script";

const ADSENSE_CLIENT_ID = "ca-pub-6991236809353624";

/** Loads the AdSense script site-wide for ad units and auto ads. */
export function GoogleAdSense() {
  return (
    <Script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
      crossOrigin="anonymous"
      strategy="afterInteractive"
    />
  );
}
