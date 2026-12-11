import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { TERMS_CONSENT_COOKIE } from "@/lib/terms-consent";

export default async function Home() {
  const consentCookie = (await cookies()).get(TERMS_CONSENT_COOKIE);

  if (consentCookie?.value === "1") {
    redirect("/home");
  }

  redirect("/welcome");
}
