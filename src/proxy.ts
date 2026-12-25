// Sends visitors who open "/" to the default language (Sinhala).
import { NextResponse, type NextRequest } from "next/server";
import { defaultLanguage } from "@/lib/config";

export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = `/${defaultLanguage}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/"],
};
