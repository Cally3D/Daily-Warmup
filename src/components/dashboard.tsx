"use client";

import { useState, useTransition, type FormEvent } from "react";
import {
  ArrowRight,
  Check,
  Circle,
  ListTodo,
  LogOut,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import {
  createItem,
  createList,
  deleteItem,
  deleteList,
  renameList,
  setItemCompleted,
  updateItem,
  type MutationResult,
} from "@/app/actions";
import { signOutAction } from "@/app/auth-actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";

type ListWithItems = Prisma.TodoListGetPayload<{ include: { items: true } }>;

type Feedback = {
  kind: "success" | "error";
  message: string;
};

const cardColors = [
  "bg-[#dce6df] text-[#426451]",
  "bg-[#eee6d9] text-[#8b7250]",
  "bg-[#e2e8e7] text-[#55706e]",
  "bg-[#e7e2eb] text-[#70617f]",
];

export function Dashboard({
  lists,
  userName,
}: {
  lists: ListWithItems[];
  userName: string;
}) {
  const [selectedId, setSelectedId] = useState(lists[0]?.id ?? "");
  const [newListName, setNewListName] = useState("");
  const [newItemTitle, setNewItemTitle] = useState("");
  const [editingList, setEditingList] = useState(false);
  const [editedListName, setEditedListName] = useState("");
  const [editingItemId, setEditingItemId] = useState("");
  const [editedItemTitle, setEditedItemTitle] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [pending, startTransition] = useTransition();
  const selectedList = lists.find((list) => list.id === selectedId) ?? lists[0];
  const openCount =
    selectedList?.items.filter((item) => !item.completed).length ?? 0;
  const doneCount = (selectedList?.items.length ?? 0) - openCount;
  const firstName = userName.includes("@")
    ? userName.slice(0, userName.indexOf("@"))
    : userName.split(" ")[0];
  const progress =
    selectedList && selectedList.items.length > 0
      ? Math.round((doneCount / selectedList.items.length) * 100)
      : 0;

  function runMutation(
    action: () => Promise<MutationResult>,
    successMessage: string,
    onSuccess?: () => void,
  ) {
    setFeedback(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (result.error) {
          setFeedback({ kind: "error", message: result.error });
          return;
        }
        onSuccess?.();
        setFeedback({ kind: "success", message: successMessage });
      } catch {
        setFeedback({
          kind: "error",
          message: "Something went wrong. Please try again.",
        });
      }
    });
  }

  function handleCreateList(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newListName;
    runMutation(
      () => createList(name),
      "Your new list is ready.",
      () => setNewListName(""),
    );
  }

  function handleCreateItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedList) return;
    const title = newItemTitle;
    runMutation(
      () => createItem(selectedList.id, title),
      "Added to your list.",
      () => setNewItemTitle(""),
    );
  }

  function handleRenameList(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedList) return;
    const name = editedListName;
    runMutation(
      () => renameList(selectedList.id, name),
      "List name updated.",
      () => setEditingList(false),
    );
  }

  function handleRenameItem(
    event: FormEvent<HTMLFormElement>,
    itemId: string,
  ) {
    event.preventDefault();
    const title = editedItemTitle;
    runMutation(
      () => updateItem(itemId, title),
      "Item updated.",
      () => setEditingItemId(""),
    );
  }

  function askToDeleteList(listId: string, name: string) {
    if (window.confirm(`Delete “${name}” and all its items?`)) {
      runMutation(
        () => deleteList(listId),
        "List deleted.",
        () => setEditingList(false),
      );
    }
  }

  function askToDeleteItem(itemId: string, title: string) {
    if (window.confirm(`Delete “${title}”?`)) {
      runMutation(() => deleteItem(itemId), "Item deleted.");
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-[#e9e7df] bg-[#f7f6f1]">
        <div className="mx-auto flex h-[68px] max-w-5xl items-center justify-between px-5 sm:px-8">
          <Link
            aria-label="Daily's home"
            className="group flex items-center gap-2.5"
            href="/"
          >
            <span className="grid size-8 place-items-center rounded-full bg-[#26372f] text-white">
              <Check
                aria-hidden="true"
                className="size-[17px]"
                strokeWidth={2.7}
              />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[15px] font-semibold tracking-tight">
                Daily&apos;s
              </span>
              <span className="mt-1 text-[9px] italic tracking-wide text-muted-foreground">
                small steps, big results
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="grid size-8 place-items-center rounded-full bg-[#dce4dc] text-xs font-semibold uppercase text-[#3d5945]">
              {firstName.slice(0, 1)}
            </span>
            <form action={signOutAction}>
              <Button
                aria-label="Log out"
                className="size-9"
                size="icon"
                variant="ghost"
              >
                <LogOut aria-hidden="true" className="size-[17px]" />
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 pb-12 pt-7 sm:px-8 sm:pt-10">
        <section className="mb-6">
          <p className="text-[15px] text-[#465149]">Good to see you,</p>
          <h1 className="mt-0.5 text-[2rem] font-semibold leading-tight tracking-[-0.045em] text-[#212a23] sm:text-[2.4rem]">
            {firstName} <span aria-hidden="true">👋</span>
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Build what you love. One step at a time.
          </p>
        </section>

        <section
          aria-label="Your progress"
          className="relative mb-8 min-h-[172px] overflow-hidden rounded-[20px] bg-[#263a33] px-5 py-5 text-white sm:px-7 sm:py-6"
        >
          <svg
            aria-hidden="true"
            className="absolute inset-0 size-full"
            preserveAspectRatio="xMidYMid slice"
            viewBox="0 0 960 280"
          >
            <defs>
              <linearGradient id="forest-bg" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0" stopColor="#354a41" />
                <stop offset="0.55" stopColor="#718073" />
                <stop offset="1" stopColor="#d0d1bd" />
              </linearGradient>
              <linearGradient id="forest-shade" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#17241f" stopOpacity=".84" />
                <stop offset=".52" stopColor="#17241f" stopOpacity=".42" />
                <stop offset="1" stopColor="#17241f" stopOpacity=".05" />
              </linearGradient>
              <filter id="forest-blur">
                <feGaussianBlur stdDeviation="11" />
              </filter>
            </defs>
            <rect fill="url(#forest-bg)" height="280" width="960" />
            <path
              d="M0 166 112 74l67 63 108-102 91 112 79-74 98 99 105-126 108 115 83-86 109 88v117H0Z"
              fill="#9ba898"
              opacity=".62"
            />
            <path
              d="m0 194 117-62 98 45 104-80 95 87 107-67 102 70 115-91 115 79 107-51v156H0Z"
              fill="#607466"
              opacity=".8"
            />
            <path
              d="m0 229 84-56 70 57 74-85 91 96 87-66 63 61 78-96 88 100 68-72 89 68 78-55 90 43v76H0Z"
              fill="#263c32"
            />
            <g filter="url(#forest-blur)" opacity=".42">
              <circle cx="610" cy="57" fill="#e7dfc4" r="44" />
              <circle cx="734" cy="172" fill="#c7d0bc" r="58" />
            </g>
            <rect fill="url(#forest-shade)" height="280" width="960" />
          </svg>
          <div className="relative flex min-h-[124px] flex-col justify-between sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium text-white/75">
                {selectedList ? "Your progress" : "A fresh start"}
              </p>
              <h2 className="mt-1 flex items-baseline gap-2">
                <span className="text-[2.35rem] font-semibold leading-none tracking-tight">
                  {doneCount}
                </span>
                <span className="text-sm text-white/80">
                  / {selectedList?.items.length ?? 0} done
                </span>
              </h2>
              <p className="mt-1.5 max-w-[230px] truncate text-xs text-white/75">
                {selectedList?.name ?? "Create your first list to begin"}
              </p>
            </div>
            <div className="mt-5 w-full max-w-[270px] sm:mt-0">
              <p className="mb-2 flex items-center justify-between text-xs text-white/85">
                <span>{openCount ? "Keep going" : "Nicely done"}</span>
                <span>{progress}%</span>
              </p>
              <div
                aria-label={`${progress}% of items complete`}
                className="h-1.5 overflow-hidden rounded-full bg-white/25"
                role="img"
              >
                <div
                  className="h-full rounded-full bg-white transition-[width]"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {feedback && (
          <p
            aria-live="polite"
            className={`mb-5 rounded-lg px-3 py-2 text-sm ${
              feedback.kind === "error"
                ? "bg-[#fff4f2] text-[#9b443a]"
                : "bg-[#eff7ef] text-primary"
            }`}
            role={feedback.kind === "error" ? "alert" : "status"}
          >
            {feedback.message}
          </p>
        )}

        <section className="mb-8">
          <div className="mb-3 flex items-end justify-between">
            <div>
              <h2 className="text-[17px] font-semibold tracking-tight">
                Your lists
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Pick a place to start.
              </p>
            </div>
            <span className="text-xs text-muted-foreground">
              {lists.length} {lists.length === 1 ? "list" : "lists"}
            </span>
          </div>
          <div className="-mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-4">
            {lists.map((list, index) => {
              const remaining = list.items.filter(
                (item) => !item.completed,
              ).length;
              const complete = list.items.length - remaining;
              const percentage =
                list.items.length > 0
                  ? Math.round((complete / list.items.length) * 100)
                  : 0;
              const active = selectedList?.id === list.id;
              return (
                <div
                  className={`group relative w-[76%] min-w-[205px] snap-start overflow-hidden rounded-[16px] border bg-card text-left transition-all sm:w-auto sm:min-w-0 ${
                    active
                      ? "border-[#9aac9a] ring-1 ring-[#9aac9a]"
                      : "border-[#e8e6de] hover:border-[#cbd5ca]"
                  }`}
                  key={list.id}
                >
                  <button
                    aria-current={active ? "true" : undefined}
                    aria-label={`Open ${list.name}, ${remaining} open items`}
                    className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                    onClick={() => {
                      setSelectedId(list.id);
                      setEditingList(false);
                      setFeedback(null);
                    }}
                    type="button"
                  >
                    <span
                      className={`relative flex h-[82px] items-start justify-between overflow-hidden px-3.5 py-3 ${cardColors[index % cardColors.length]}`}
                    >
                      <span className="absolute -right-4 -top-8 size-28 rounded-full border border-current/10" />
                      <span className="absolute -right-1 -top-5 size-20 rounded-full border border-current/10" />
                      <span className="relative inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2 py-1 text-[10px] font-medium">
                        <span
                          className={`size-1.5 rounded-full ${
                            remaining ? "bg-[#6d8b72]" : "bg-[#527b56]"
                          }`}
                        />
                        {remaining ? "In progress" : "All done"}
                      </span>
                      <span className="relative mt-0.5 opacity-65">
                        <ListTodo aria-hidden="true" className="size-5" />
                      </span>
                    </span>
                    <span className="block px-3.5 pb-3.5 pt-3">
                      <span className="block truncate text-sm font-medium text-foreground">
                        {list.name}
                      </span>
                      <span className="mt-1 flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>
                          {remaining} open · {complete} done
                        </span>
                        <span>{percentage}%</span>
                      </span>
                      <span
                        aria-hidden="true"
                        className="mt-2 block h-1 overflow-hidden rounded-full bg-[#edf0eb]"
                      >
                        <span
                          className="block h-full rounded-full bg-[#496d53]"
                          style={{ width: `${percentage}%` }}
                        />
                      </span>
                    </span>
                  </button>
                  <Button
                    aria-label={`Delete ${list.name}`}
                    className="absolute right-2 top-[43px] size-8 bg-white/80 opacity-100 backdrop-blur-sm hover:bg-white sm:opacity-0 sm:focus-visible:opacity-100 sm:group-hover:opacity-100"
                    onClick={() => askToDeleteList(list.id, list.name)}
                    size="icon"
                    variant="destructive"
                  >
                    <Trash2 aria-hidden="true" className="size-3.5" />
                  </Button>
                </div>
              );
            })}
            <form
              className="flex min-h-[168px] w-[76%] min-w-[205px] snap-start flex-col justify-center gap-2 rounded-[16px] border border-dashed border-[#d6ddd4] bg-[#fbfbf8] px-4 sm:w-auto sm:min-w-0"
              onSubmit={handleCreateList}
            >
              <label
                className="text-xs font-medium text-muted-foreground"
                htmlFor="new-list"
              >
                Make a new list
              </label>
              <div className="flex gap-2">
                <Input
                  className="h-9 min-w-0 bg-white px-2.5 text-xs"
                  id="new-list"
                  maxLength={60}
                  onChange={(event) => setNewListName(event.target.value)}
                  placeholder="Name your list"
                  value={newListName}
                />
                <Button
                  aria-label="Create list"
                  className="size-9"
                  disabled={pending || !newListName.trim()}
                  size="icon"
                  type="submit"
                >
                  <Plus aria-hidden="true" className="size-4" />
                </Button>
              </div>
            </form>
          </div>
        </section>

        <section className="rounded-[18px] border border-[#e8e6de] bg-card px-4 py-4 sm:px-6 sm:py-5">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-[17px] font-semibold tracking-tight">
                  Your tasks
                </h2>
                {selectedList && (
                  <>
                    <span aria-hidden="true" className="text-[#b2b9ae]">
                      /
                    </span>
                    {editingList ? (
                      <form
                        className="flex min-w-0 gap-1.5"
                        onSubmit={handleRenameList}
                      >
                        <Input
                          aria-label="List name"
                          autoFocus
                          className="h-8 min-w-0 max-w-48 text-sm"
                          maxLength={60}
                          onChange={(event) =>
                            setEditedListName(event.target.value)
                          }
                          value={editedListName}
                        />
                        <Button disabled={pending} size="sm" type="submit">
                          Save
                        </Button>
                        <Button
                          aria-label="Cancel renaming list"
                          className="size-8"
                          onClick={() => setEditingList(false)}
                          size="icon"
                          type="button"
                          variant="ghost"
                        >
                          <X aria-hidden="true" className="size-4" />
                        </Button>
                      </form>
                    ) : (
                      <>
                        <span className="max-w-40 truncate text-sm font-medium text-[#526258]">
                          {selectedList.name}
                        </span>
                        <Button
                          aria-label={`Rename ${selectedList.name}`}
                          className="size-7"
                          onClick={() => {
                            setEditedListName(selectedList.name);
                            setEditingList(true);
                          }}
                          size="icon"
                          variant="ghost"
                        >
                          <Pencil aria-hidden="true" className="size-3.5" />
                        </Button>
                      </>
                    )}
                  </>
                )}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {selectedList
                  ? openCount === 0
                    ? "All caught up. Nicely done."
                    : `${openCount} ${openCount === 1 ? "task" : "tasks"} left`
                  : "Make a list and add your first task."}
                {doneCount > 0 && ` · ${doneCount} done`}
              </p>
            </div>
            {selectedList && (
              <form
                className="flex w-full gap-2 sm:w-auto sm:min-w-[280px]"
                onSubmit={handleCreateItem}
              >
                <Input
                  aria-label="Add a task"
                  autoComplete="off"
                  className="h-10 min-w-0 bg-[#fbfbf8]"
                  maxLength={200}
                  onChange={(event) => setNewItemTitle(event.target.value)}
                  placeholder="Add something to remember…"
                  value={newItemTitle}
                />
                <Button
                  aria-label="Add task"
                  className="h-10 px-3"
                  disabled={pending || !newItemTitle.trim()}
                  type="submit"
                >
                  <Plus aria-hidden="true" className="size-4" />
                  <span className="hidden sm:inline">Add</span>
                </Button>
              </form>
            )}
          </div>

          {selectedList && selectedList.items.length > 0 ? (
            <ul className="divide-y divide-[#efeee9]">
              {selectedList.items.map((item) => (
                <li
                  className="group flex min-h-[54px] items-center gap-3 py-2"
                  key={item.id}
                >
                  <Checkbox
                    aria-label={`${item.completed ? "Mark as not done" : "Mark as done"}: ${item.title}`}
                    checked={item.completed}
                    disabled={pending}
                    onCheckedChange={(checked) =>
                      runMutation(
                        () =>
                          setItemCompleted(
                            item.id,
                            checked === true,
                          ),
                        checked === true
                          ? "Marked as done."
                          : "Moved back to your list.",
                      )
                    }
                  />
                  {editingItemId === item.id ? (
                    <form
                      className="flex min-w-0 flex-1 gap-2"
                      onSubmit={(event) => handleRenameItem(event, item.id)}
                    >
                      <Input
                        aria-label="Edit task"
                        autoFocus
                        className="h-9"
                        maxLength={200}
                        onChange={(event) =>
                          setEditedItemTitle(event.target.value)
                        }
                        value={editedItemTitle}
                      />
                      <Button disabled={pending} size="sm" type="submit">
                        Save
                      </Button>
                    </form>
                  ) : (
                    <span
                      className={`min-w-0 flex-1 break-words text-sm leading-6 ${
                        item.completed
                          ? "text-[#929b92] line-through decoration-[#aab3a9]"
                          : "text-foreground"
                      }`}
                    >
                      {item.title}
                    </span>
                  )}
                  {editingItemId !== item.id && (
                    <div className="flex shrink-0 items-center sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                      <Button
                        aria-label={`Edit ${item.title}`}
                        className="size-8"
                        onClick={() => {
                          setEditedItemTitle(item.title);
                          setEditingItemId(item.id);
                        }}
                        size="icon"
                        variant="ghost"
                      >
                        <Pencil aria-hidden="true" className="size-3.5" />
                      </Button>
                      <Button
                        aria-label={`Delete ${item.title}`}
                        className="size-8"
                        onClick={() => askToDeleteItem(item.id, item.title)}
                        size="icon"
                        variant="ghost"
                      >
                        <Trash2
                          aria-hidden="true"
                          className="size-3.5 text-[#a34c43]"
                        />
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : selectedList ? (
            <div className="flex min-h-[120px] flex-col items-center justify-center rounded-xl border border-dashed border-[#e3e7df] bg-[#fbfbf8] px-4 text-center">
              <span className="mb-2 grid size-8 place-items-center rounded-full bg-[#edf2eb] text-primary">
                <Circle aria-hidden="true" className="size-4" />
              </span>
              <p className="text-sm font-medium">A fresh start.</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Add your first task above and take it from there.
              </p>
            </div>
          ) : (
            <div className="flex min-h-[120px] flex-col items-center justify-center rounded-xl border border-dashed border-[#e3e7df] bg-[#fbfbf8] px-4 text-center">
              <span className="mb-2 grid size-8 place-items-center rounded-full bg-[#edf2eb] text-primary">
                <ListTodo aria-hidden="true" className="size-4" />
              </span>
              <p className="text-sm font-medium">Start with one list.</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Create a list above, then add a few things you want to remember.
              </p>
            </div>
          )}
        </section>

        <div className="mt-5 flex items-center justify-center gap-2 text-[11px] text-muted-foreground">
          <Check aria-hidden="true" className="size-3 text-primary" />
          Your lists are private to your account
          <ArrowRight aria-hidden="true" className="size-3 -rotate-45" />
        </div>
      </main>
    </div>
  );
}
