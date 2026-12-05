import Link from "next/link";
import { getProfile } from "@/lib/auth";

const link = "inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-2.5 hover:bg-sand sm:px-4";

export async function AccountMenu() {
  const profile = await getProfile();
  if (!profile) return <Link href="/login" className={link}>Sign in</Link>;
  return (
    <>
      {profile.role === "admin" && <Link href="/admin" className={link}>Admin</Link>}
      <Link href="/account" className={link}>Account</Link>
    </>
  );
}

export async function ManageLink() {
  const profile = await getProfile();
  return profile?.role === "manager" ? (
    <Link href="/manage" className={manageClass}>My hostels</Link>
  ) : (
    <ListLink />
  );
}

const manageClass = "whitespace-nowrap rounded-full border border-ink px-2.5 py-2.5 min-[380px]:px-3 sm:px-4 font-medium hover:bg-ink hover:text-paper";

export function ListLink() {
  return (
    <Link href="/manage/join" className={manageClass}>
      List<span className="hidden sm:inline"> your</span> hostel
    </Link>
  );
}
