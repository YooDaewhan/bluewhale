import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { env, goTo, kakaoRedirectUri } from "../../server";

// Kakao login, step 1: send the browser to Kakao (step 2 is ./callback).
// No `scope` here: Kakao asks for whatever 동의항목 the console has on, so name/phone start flowing once the biz app is approved.
export async function GET() {
  const state = randomBytes(16).toString("base64url");
  (await cookies()).set("bw_kstate", state, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 600 });
  const url = new URL("https://kauth.kakao.com/oauth/authorize");
  url.search = new URLSearchParams({ client_id: env("KAKAO_REST_API_KEY"), redirect_uri: await kakaoRedirectUri(), response_type: "code", state }).toString();
  return goTo(url);
}
