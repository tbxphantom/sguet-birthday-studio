import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "sguet-birthday-studio",
    phase: 1,
    timezone: "Asia/Ho_Chi_Minh",
    timestamp: new Date().toISOString(),
  });
}
