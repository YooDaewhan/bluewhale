import { cookies } from "next/headers";
import { env, exec, goTo, kakaoRedirectUri, q, setMemberSession, str } from "../../../server";

// Kakao login, step 2: code → token → profile → members row → member cookie.
// name / phone_number only arrive after the biz-app review; until then the profile nickname is used and phone stays NULL
// (the first order fills it, see rememberPhone).
export async function GET(req: Request) {
  const u = new URL(req.url);
  const redirectUri = await kakaoRedirectUri();
  const home = new URL("/", redirectUri);
  const fail = (why: string) => {
    console.error("kakao login:", why);
    return goTo(new URL("/login?error=kakao", home));
  };

  const jar = await cookies();
  const state = jar.get("bw_kstate")?.value;
  jar.delete("bw_kstate");
  const code = u.searchParams.get("code");
  if (!code || !state || u.searchParams.get("state") !== state) return fail(u.searchParams.get("error") ?? "state mismatch");

  const tokenRes = await fetch("https://kauth.kakao.com/oauth/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded;charset=utf-8" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: env("KAKAO_REST_API_KEY"),
      redirect_uri: redirectUri,
      code,
      ...(process.env.KAKAO_CLIENT_SECRET ? { client_secret: process.env.KAKAO_CLIENT_SECRET } : {}),
    }),
  });
  const token = await tokenRes.json().catch(() => ({}));
  if (!tokenRes.ok) return fail(`token ${tokenRes.status} ${token.error_code ?? ""} ${token.error_description ?? ""}`);

  const meRes = await fetch("https://kapi.kakao.com/v2/user/me", { headers: { authorization: `Bearer ${token.access_token}` } });
  const me = await meRes.json().catch(() => ({}));
  if (!meRes.ok || !me.id) return fail(`user/me ${meRes.status}`);

  const acc = me.kakao_account ?? {};
  const name = str(acc.name || acc.profile?.nickname || me.properties?.nickname || "고객", 50);
  // "+82 10-1234-5678" → "010-1234-5678"
  const phone = acc.phone_number ? str(String(acc.phone_number).replace(/^\+82\s*/, "0"), 20) : null;

  await exec(
    `INSERT INTO members (kakao_id, nickname, phone, last_login_at) VALUES (?,?,?,NOW()) AS n
     ON DUPLICATE KEY UPDATE nickname = n.nickname, phone = COALESCE(n.phone, members.phone), last_login_at = NOW()`,
    [String(me.id), name, phone],
  );
  const [m] = await q("SELECT id FROM members WHERE kakao_id = ?", [String(me.id)]);
  await setMemberSession(m.id);
  return goTo(home);
}
