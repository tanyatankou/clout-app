import { UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import Link from "next/link";

export default async function Home() {
  const { userId } = await auth();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-black text-white">
      <h1 className="mb-4 text-5xl font-bold">CLOUT</h1>
      <p className="mb-2 text-xl">Creators Collective Union</p>
      <p className="mb-6 text-gray-400">
        Creators Love Ownership, Unity, and Trust
      </p>

      {!userId ? (
        <p className="text-gray-400">Please sign in to continue</p>
      ) : (
        <div className="flex flex-col items-center gap-4">
          <UserButton />
          <Link
            href="/dashboard"
            className="rounded-xl bg-white px-6 py-3 text-black"
          >
            Go to Dashboard
          </Link>
        </div>
      )}
    </main>
  );
}