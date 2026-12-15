import { requireApiUser } from "@/server/auth/api-user";
import { errorResponse } from "@/server/errors";
import { retryFailedOrder } from "@/server/services/order-service";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireApiUser("ADMIN");
    const { id } = await params;
    return Response.json({ order: await retryFailedOrder(id, admin.id) });
  } catch (error) {
    return errorResponse(error);
  }
}
