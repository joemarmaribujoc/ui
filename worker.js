// Serves this repo under https://www.joemarmaribujoc.com/ui/.
// Requests arrive with the /ui prefix, while the site files live at the repo
// root, so the prefix is stripped before the assets binding serves the file.

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/ui") {
      url.pathname = "/ui/";
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname.startsWith("/ui/")) {
      const target = new URL(url);
      target.pathname = url.pathname.slice(3) || "/";
      return env.ASSETS.fetch(new Request(target.toString(), request));
    }

    return env.ASSETS.fetch(request);
  },
};
