const trimSlash = value => value.replace(/\/+$/, "");

// The main marketing site. The nav links point here, because this site has no pages of its own except the status and its history.
export const siteUrl = trimSlash(process.env.NEXT_PUBLIC_SITE_URL || "https://www.ormitechit.com");

export const appLinks = {
  app: trimSlash(process.env.NEXT_PUBLIC_APP_URL || "https://app.ormitechit.com"),
  docs: trimSlash(process.env.NEXT_PUBLIC_DOCS_URL || "https://docs.ormitechit.com")
};

export const authLinks = {
  login: `${appLinks.app}/login`,
  register: `${appLinks.app}/register`
};

// The OrmiTech API. Read on the server only (see lib/status.js), so the browser never calls it and no CORS entry is needed.
export const apiUrl = trimSlash(process.env.STATUS_API_URL || process.env.NEXT_PUBLIC_API_URL || "https://api.ormitechit.com");

export const statusUrl = trimSlash(process.env.NEXT_PUBLIC_STATUS_URL || "https://status.ormitechit.com");
