const ORIGIN = "https://craigslist-mall.onrender.com";

export default {
  async fetch(request) {
    const incoming = new URL(request.url);
    const upstream = new URL(incoming.pathname + incoming.search, ORIGIN);

    // This is a fixed-origin reverse proxy. Never accept an upstream host
    // from the visitor, which would turn the Worker into an open proxy.
    const headers = new Headers(request.headers);
    headers.delete("host");
    headers.delete("cf-connecting-ip");
    headers.delete("cf-ray");

    const init = {
      method: request.method,
      headers,
      redirect: "manual"
    };

    if (request.method !== "GET" && request.method !== "HEAD") {
      init.body = request.body;
    }

    let response;
    try {
      response = await fetch(new Request(upstream.toString(), init));
    } catch {
      return new Response("Craigslist Mall is temporarily unavailable. Please try again shortly.", {
        status: 502,
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "cache-control": "no-store"
        }
      });
    }

    const responseHeaders = new Headers(response.headers);
    responseHeaders.delete("alt-svc");
    responseHeaders.delete("server-timing");

    // Keep same-site redirects on the public Worker hostname.
    const location = responseHeaders.get("location");
    if (location) {
      try {
        const redirectUrl = new URL(location, ORIGIN);
        if (redirectUrl.origin === ORIGIN) {
          redirectUrl.protocol = incoming.protocol;
          redirectUrl.host = incoming.host;
          responseHeaders.set("location", redirectUrl.toString());
        }
      } catch {
        // Leave non-URL Location values untouched.
      }
    }

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders
    });
  }
};
