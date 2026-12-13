import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Dashboard } from "@/components/dashboard";
import { prisma } from "@/lib/prisma";

export default async function Home() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const lists = await prisma.todoList.findMany({
    where: { userId: session.user.id },
    include: {
      items: {
        orderBy: [{ completed: "asc" }, { createdAt: "asc" }],
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <Dashboard
      lists={lists}
      userName={session.user.name || session.user.email || "there"}
    />
  );
}
