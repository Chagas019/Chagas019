import { handle, json } from "@/server/http";
import * as repo from "@/server/repo";

export const dynamic = "force-dynamic";
export const GET = handle(async () => json({ conversations: repo.conversationSummaries() }));
