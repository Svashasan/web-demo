/* Svashasan Account: front-end config. The only file you edit per environment.
   No secrets here: everything in this file is public by design. */
(function () {
  var local = location.hostname === "localhost" || location.hostname === "127.0.0.1";
  window.SVASHASAN_ACCOUNT_CONFIG = {
    apiBase: local ? "http://localhost:8000/v1" : "https://api.svashasan.com/v1",
    // true when the host serves /charging for charging.html (CloudFront function / S3 routing rule)
    cleanUrls: !local,
    siteHome: "https://svashasan.com/",
    supportUrl: "https://svashasan.com/support",
    privacyUrl: "https://svashasan.com/privacy-policy",
    termsUrl: "https://svashasan.com/terms-of-use",
  };
})();
