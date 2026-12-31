import { notFound } from "next/navigation";
import Client from "@/components/Client";
export default async function Page({
  params,
}: {
  params: Promise<{ view: string }>;
}) {
  const { view } = await params;
  if (
    ![
      "login",
      "register",
      "dashboard",
      "workspace",
      "history",
      "settings",
    ].includes(view)
  )
    notFound();
  return <Client view={view} />;
}
