"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  itemTitleSchema,
  listNameSchema,
  recordIdSchema,
} from "@/lib/validation";

export type MutationResult = {
  success?: true;
  error?: string;
};

async function currentUserId() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session.user.id;
}

export async function createList(name: string): Promise<MutationResult> {
  const userId = await currentUserId();
  const parsedName = listNameSchema.safeParse(name);
  if (!parsedName.success) return { error: parsedName.error.issues[0]?.message };

  await prisma.todoList.create({
    data: { name: parsedName.data, userId },
  });
  revalidatePath("/");
  return { success: true };
}

export async function renameList(
  listId: string,
  name: string,
): Promise<MutationResult> {
  const userId = await currentUserId();
  const parsedId = recordIdSchema.safeParse(listId);
  const parsedName = listNameSchema.safeParse(name);
  if (!parsedId.success) return { error: "That list could not be found." };
  if (!parsedName.success) return { error: parsedName.error.issues[0]?.message };

  const updated = await prisma.todoList.updateMany({
    where: { id: parsedId.data, userId },
    data: { name: parsedName.data },
  });
  if (updated.count === 0) return { error: "That list could not be found." };

  revalidatePath("/");
  return { success: true };
}

export async function deleteList(listId: string): Promise<MutationResult> {
  const userId = await currentUserId();
  const parsedId = recordIdSchema.safeParse(listId);
  if (!parsedId.success) return { error: "That list could not be found." };

  const deleted = await prisma.todoList.deleteMany({
    where: { id: parsedId.data, userId },
  });
  if (deleted.count === 0) return { error: "That list could not be found." };

  revalidatePath("/");
  return { success: true };
}

export async function createItem(
  listId: string,
  title: string,
): Promise<MutationResult> {
  const userId = await currentUserId();
  const parsedId = recordIdSchema.safeParse(listId);
  const parsedTitle = itemTitleSchema.safeParse(title);
  if (!parsedId.success) return { error: "That list could not be found." };
  if (!parsedTitle.success) {
    return { error: parsedTitle.error.issues[0]?.message };
  }

  const list = await prisma.todoList.findFirst({
    where: { id: parsedId.data, userId },
    select: { id: true },
  });
  if (!list) return { error: "That list could not be found." };

  await prisma.todoItem.create({
    data: { title: parsedTitle.data, listId: list.id },
  });
  revalidatePath("/");
  return { success: true };
}

export async function updateItem(
  itemId: string,
  title: string,
): Promise<MutationResult> {
  const userId = await currentUserId();
  const parsedId = recordIdSchema.safeParse(itemId);
  const parsedTitle = itemTitleSchema.safeParse(title);
  if (!parsedId.success) return { error: "That item could not be found." };
  if (!parsedTitle.success) {
    return { error: parsedTitle.error.issues[0]?.message };
  }

  const updated = await prisma.todoItem.updateMany({
    where: { id: parsedId.data, list: { is: { userId } } },
    data: { title: parsedTitle.data },
  });
  if (updated.count === 0) return { error: "That item could not be found." };

  revalidatePath("/");
  return { success: true };
}

export async function setItemCompleted(
  itemId: string,
  completed: boolean,
): Promise<MutationResult> {
  const userId = await currentUserId();
  const parsedId = recordIdSchema.safeParse(itemId);
  if (!parsedId.success) return { error: "That item could not be found." };
  if (typeof completed !== "boolean") {
    return { error: "Choose whether the item is done." };
  }

  const updated = await prisma.todoItem.updateMany({
    where: { id: parsedId.data, list: { is: { userId } } },
    data: { completed },
  });
  if (updated.count === 0) return { error: "That item could not be found." };

  revalidatePath("/");
  return { success: true };
}

export async function deleteItem(itemId: string): Promise<MutationResult> {
  const userId = await currentUserId();
  const parsedId = recordIdSchema.safeParse(itemId);
  if (!parsedId.success) return { error: "That item could not be found." };

  const deleted = await prisma.todoItem.deleteMany({
    where: { id: parsedId.data, list: { is: { userId } } },
  });
  if (deleted.count === 0) return { error: "That item could not be found." };

  revalidatePath("/");
  return { success: true };
}
