import { redirect } from "next/navigation";

// /gtm is the private area's front door. The board is the first page in it.
export default function GtmIndex() {
  redirect("/gtm/board");
}
