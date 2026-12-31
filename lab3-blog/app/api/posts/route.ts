import { getPostsPage } from "@/lib/posts";
import { parsePostsQuery } from "@/lib/post-query";

export async function GET(request: Request) {
  const query = parsePostsQuery(new URL(request.url).searchParams);
  const result = await getPostsPage(query);
  return Response.json(result, { headers: { "Cache-Control": "no-store" } });
}
