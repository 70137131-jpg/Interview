import { Prisma } from "@/generated/prisma/client";
import { ZodError } from "zod";
import { InvalidTransitionError } from "@/server/domain/order-state";

export class AppError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status: number,
    readonly fields?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function errorResponse(error: unknown): Response {
  if (error instanceof AppError) {
    return Response.json(
      { error: { code: error.code, message: error.message, ...(error.fields ? { fields: error.fields } : {}) } },
      { status: error.status },
    );
  }

  if (error instanceof ZodError) {
    return Response.json(
      { error: { code: "VALIDATION_ERROR", message: "Check the submitted values.", fields: error.flatten().fieldErrors } },
      { status: 400 },
    );
  }

  if (error instanceof SyntaxError) {
    return Response.json({ error: { code: "BAD_REQUEST", message: "Request body must be valid JSON." } }, { status: 400 });
  }

  if (error instanceof InvalidTransitionError) {
    return Response.json(
      { error: { code: "INVALID_TRANSITION", message: error.message } },
      { status: 409 },
    );
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    return Response.json({ error: { code: "CONFLICT", message: "This request conflicts with an existing record." } }, { status: 409 });
  }

  console.error("Unhandled API error:", error);
  return Response.json({ error: { code: "INTERNAL_ERROR", message: "Something went wrong." } }, { status: 500 });
}

export function unauthorized(message = "Sign in to continue."): AppError {
  return new AppError("UNAUTHORIZED", message, 401);
}

export function forbidden(message = "You do not have access to this resource."): AppError {
  return new AppError("FORBIDDEN", message, 403);
}
