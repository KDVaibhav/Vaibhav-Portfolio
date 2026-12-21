import { requireUser } from "@/lib/require-user";
import { getBoard } from "@/lib/gtm/private";
import { safeError } from "@/lib/db";
import { BoardView } from "./BoardView";

// Live from the database on every request: the board is the point of the page.
export const dynamic = "force-dynamic";

export const metadata = { title: "Scratchboard", robots: { index: false, follow: false } };

export default async function BoardPage() {
  // Middleware already gated this path, and the private layout checked again. This
  // check is the one that guards the data read itself.
  await requireUser();

  let board = null;
  let error = "";
  try {
    board = await getBoard();
  } catch (e) {
    error = safeError(e);
  }
  return <BoardView board={board} error={error} />;
}
