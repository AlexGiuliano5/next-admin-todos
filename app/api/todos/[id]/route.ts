import { getUserSessionServer } from "@/auth/actions/auth-actions";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import * as yup from "yup";

const getTodo = async (id: string): Promise<any | undefined> => {
  const user = await getUserSessionServer();

  if (!user) {
    return null;
  }
  const todo = await prisma.todo.findFirst({ where: { id } });

  if (todo?.userId !== user.id) {
    return null;
  }

  return todo;
};

export async function GET(
  request: Request,
  segments: RouteContext<"/api/todos/[id]">,
) {
  const { id } = await segments.params;

  const todo = await getTodo(id);

  if (!todo) {
    return NextResponse.json(
      { error: `Todo con id ${id} no existe.` },
      { status: 404 },
    );
  }

  return NextResponse.json(todo);
}

const putSchema = yup.object({
  completed: yup.boolean().optional(),
  description: yup.string().optional(),
});

export async function PUT(
  request: Request,
  segments: RouteContext<"/api/todos/[id]">,
) {
  const { id } = await segments.params;

  const todo = await getTodo(id);

  if (!todo) {
    return NextResponse.json(
      { error: `Todo con id ${id} no existe.` },
      { status: 404 },
    );
  }

  try {
    const { completed, description } = await putSchema.validate(
      await request.json(),
    );

    const updatedTodo = await prisma.todo.update({
      where: { id },
      data: { completed, description },
    });

    return NextResponse.json(updatedTodo);
  } catch (error) {
    return NextResponse.json(error, { status: 400 });
  }
}
