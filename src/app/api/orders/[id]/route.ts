import { requireApiUser } from "@/server/auth/api-user";
import { errorResponse } from "@/server/errors";
import { getOrderDetail } from "@/server/services/order-service";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireApiUser();
    const { id } = await params;
    const order = await getOrderDetail(id, user.role === "CUSTOMER" ? user.id : undefined);
    return Response.json(order);
  } catch (error) {
    return errorResponse(error);
  }
}
