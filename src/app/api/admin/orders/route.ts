import { requireApiUser } from "@/server/auth/api-user";
import { errorResponse } from "@/server/errors";
import { listAdminOrders } from "@/server/services/order-service";
import { adminOrderQuerySchema } from "@/server/validation/orders";

export async function GET(request: Request) {
  try {
    await requireApiUser("ADMIN");
    const url = new URL(request.url);
    const query = adminOrderQuerySchema.parse({
      status: url.searchParams.get("status") ?? undefined,
      provider: url.searchParams.get("provider") ?? undefined,
      page: url.searchParams.get("page") ?? undefined,
      pageSize: url.searchParams.get("pageSize") ?? undefined,
    });
    return Response.json(await listAdminOrders(query));
  } catch (error) {
    return errorResponse(error);
  }
}
