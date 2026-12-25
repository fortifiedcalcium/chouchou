// mychouchou.pages.dev only passes visits on to the chouchou Worker, which is the whole site.
export default {
  fetch: (request, env) => env.SITE.fetch(request),
};
