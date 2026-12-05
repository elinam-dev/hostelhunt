import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const within = (path: string, base: string) => path === base || path.startsWith(`${base}/`);

// Refreshes the Supabase session cookie and keeps people out of areas their
// role can't use. Pages and database rules check again; this is the first gate.
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(toSet) {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const manage = within(path, "/manage") && path !== "/manage/join";
  const admin = within(path, "/admin");
  if (!manage && !admin && !within(path, "/account")) return response;

  const go = (to: string) => {
    const redirect = NextResponse.redirect(new URL(to, request.url));
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    return redirect;
  };
  if (!data.user) return go(`/login?next=${encodeURIComponent(path)}`);
  if (manage || admin) {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
    if (admin && profile?.role !== "admin") return go("/");
    if (manage && profile?.role !== "manager" && profile?.role !== "admin") return go("/manage/join");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|brand/|.*\\.(?:png|jpg|jpeg|svg|webp|ico)$).*)"],
};
