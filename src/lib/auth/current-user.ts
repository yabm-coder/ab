import "server-only";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession } from "./session";

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: { company: true },
  });

  return user;
}

/** Haalt de ingelogde gebruiker op, of stuurt door naar /login als er geen sessie is. */
export async function requireCurrentUser() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}
