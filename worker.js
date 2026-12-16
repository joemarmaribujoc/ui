// Serves this repo under https://www.joemarmaribujoc.com/ui/.
// Requests arrive with the /ui prefix, while the site files live at the repo
// root, so the prefix is stripped before the assets binding serves the file.

const PREFIX = "/ui";

// Static Assets canonicalise HTML URLs with root-relative redirects, for example
// /case-study/case01.html -> /case-study/case01. Put the /ui prefix back on
// those Location headers so visitors stay on the /ui site instead of landing
// on the apex site.
function withPrefix(location, origin) {
  try {
    const target = new URL(location, origin);
    if (target.origin !== origin) return location;
    if (target.pathname === PREFIX || target.pathname.startsWith(PREFIX + "/")) {
      return target.toString();
    }
    target.pathname = PREFIX + target.pathname;
    return target.toString();
  } catch {
    return location;
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === PREFIX) {
      url.pathname = PREFIX + "/";
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname.startsWith(PREFIX + "/")) {
      const target = new URL(url);
      target.pathname = url.pathname.slice(PREFIX.length) || "/";

      const response = await env.ASSETS.fetch(new Request(target.toString(), request));

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("Location");
        if (location) {
          const headers = new Headers(response.headers);
          headers.set("Location", withPrefix(location, url.origin));
          return new Response(response.body, {
            status: response.status,
            statusText: response.statusText,
            headers,
          });
        }
      }

      return response;
    }

    return env.ASSETS.fetch(request);
  },
};
