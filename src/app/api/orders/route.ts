import { requireApiUser } from "@/server/auth/api-user";
import { errorResponse, AppError } from "@/server/errors";
import { createCustomerOrder, listCustomerOrders } from "@/server/services/order-service";
import { idempotencyKeySchema } from "@/server/validation/orders";
import { z } from "zod";

const paginationSchema = z.object({ page: z.coerce.number().int().min(1).default(1), pageSize: z.coerce.number().int().min(1).max(50).default(10) });

export async function GET(request: Request) {
  try {
    const user = await requireApiUser("CUSTOMER");
    const url = new URL(request.url);
    const pagination = paginationSchema.parse({
      page: url.searchParams.get("page") ?? undefined,
      pageSize: url.searchParams.get("pageSize") ?? undefined,
    });
    return Response.json(await listCustomerOrders(user.id, pagination.page, pagination.pageSize));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireApiUser("CUSTOMER");
    const key = idempotencyKeySchema.safeParse(request.headers.get("Idempotency-Key"));
    if (!key.success) throw new AppError("IDEMPOTENCY_KEY_REQUIRED", "Send a UUID in the Idempotency-Key header.", 400);
    const result = await createCustomerOrder(user.id, await request.json(), key.data);
    return Response.json(result, { status: result.reused ? 200 : 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
