export default {
  basePath: "/analytics",
  // Lets login work when the request comes through the main website's rewrite
  experimental: { serverActions: { allowedOrigins: ["www.owshomarketplace.com", "owshomarketplace.com"] } },
};
