import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/app/_lib/auth"; // Adjust the import path

async function Page() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/signin");
  }

  return <div>Hello world</div>;
}

export default Page;
