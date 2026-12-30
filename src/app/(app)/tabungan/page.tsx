import { redirect } from "next/navigation";

export default function TabunganRedirectPage() {
  redirect("/simpanan?notice=non-bank");
}
