"use server";

import { z } from "zod";
import { listHostelsBySlugs } from "@/lib/hostels";
import type { HostelCard } from "@/types/db";

const slugs = z.array(z.string().min(1).max(120)).max(100);

export async function savedCards(input: string[]): Promise<HostelCard[]> {
  const parsed = slugs.safeParse(input);
  if (!parsed.success) return [];
  return listHostelsBySlugs(parsed.data);
}
