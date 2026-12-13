import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { auth } from "@/auth";
import { Leaf } from "lucide-react";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user?.id) redirect("/");

  return (
    <main className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(380px,0.9fr)]">
      <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-14">
        <AuthForm />
      </section>
      <aside className="relative hidden overflow-hidden bg-[#eaf0e8] px-12 py-14 lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="absolute -right-36 -top-32 size-[520px] rounded-full border border-[#d6e1d4]"
        />
        <div
          aria-hidden="true"
          className="absolute -right-16 -top-12 size-[360px] rounded-full border border-[#d6e1d4]"
        />
        <div className="relative flex items-center gap-2 text-sm font-medium text-primary">
          <span className="size-2 rounded-full bg-primary" />
          Your day, at your pace
        </div>
        <div className="relative max-w-lg">
          <span className="mb-8 grid size-14 place-items-center rounded-2xl bg-primary text-white shadow-sm">
            <Leaf aria-hidden="true" className="size-7" />
          </span>
          <p className="text-4xl font-medium leading-[1.2] tracking-tight text-[#23372b]">
            Small steps still move you forward.
          </p>
          <p className="mt-5 max-w-sm text-base leading-7 text-[#657468]">
            Gather your thoughts, make a plan, and give your attention to one
            thing at a time.
          </p>
        </div>
        <p className="relative text-xs text-[#778477]">
          A calm place for your everyday.
        </p>
      </aside>
    </main>
  );
}
