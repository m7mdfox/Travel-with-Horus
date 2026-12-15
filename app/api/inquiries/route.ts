import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Custom trip requests are no longer accepted here. Please contact our Aswan team." },
    { status: 410 },
  );
}
