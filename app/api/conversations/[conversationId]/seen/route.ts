import getCurrentUser from "@/app/actions/getCurrentUser";
import { NextResponse } from "next/server";
import prisma from "@/app/lib/prismadb";
import { pusherServer } from "@/app/lib/pusher"; // ✅ uncomment + path fix kiya

interface IParams {
  conversationId?: string;
}

export async function POST(request: Request, { params }: { params: IParams }) {
  try {
    const currentUser = await getCurrentUser();
    const { conversationId } = await params;

    // Auth check
    if (!currentUser?.id || !currentUser?.email) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    if (!conversationId) {
      return new NextResponse("ConversationId is required", { status: 400 });
    }

    // Conversation fetch with messages
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        messages: {
          include: { seen: true },
          orderBy: { createdAt: 'desc' },
        },
        users: true,
      },
    });

    if (!conversation) {
      return new NextResponse("Invalid ID", { status: 400 });
    }

    const lastMessage = conversation.messages[0];

    if (!lastMessage) {
      return NextResponse.json(conversation);
    }

    // ✅ Already seen check — agar dekh liya toh dobara DB update mat karo
    const alreadySeen = lastMessage.seen.some(
      (user) => user.id === currentUser.id
    );

    if (alreadySeen) {
      return NextResponse.json(conversation);
    }

    // Seen update — current user ko seenIds mein add karo
    const updatedMessage = await prisma.message.update({
      where: { id: lastMessage.id },
      include: {
        sender: true,
        seen: true,
      },
      data: {
        seen: {
          connect: { id: currentUser.id }, // already seen hai toh duplicate nahi banega
        },
      },
    });

    // ✅ Pusher — sidebar mein conversation update karo
    // currentUser.email channel pe trigger — sirf is user ka sidebar update hoga
    await pusherServer.trigger(currentUser.email, "conversation:update", {
      id: conversationId,
      messages: [updatedMessage],
    });

    // ✅ Pusher — message ka seen status update karo
    // conversationId channel pe trigger — dono users ko "Seen" dikh jaayega
    await pusherServer.trigger(
      conversationId,
      "message:update",
      updatedMessage
    );

    return NextResponse.json(updatedMessage);
  } catch (error) {
    console.error("ERROR_MESSAGES_SEEN", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: IParams }) {
    try {
        const { conversationId } = await params;
        const currentUser = await getCurrentUser();

        if (!currentUser?.id) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        if (!conversationId) {
            return new NextResponse('ConversationId is required', { status: 400 });
        }

        const conversation = await prisma.conversation.findUnique({
            where: { id: conversationId },
            include: { users: true }
        });

        if (!conversation) {
            return new NextResponse('Not Found', { status: 404 });
        }

        // sirf member delete kar sakta hai
        if (!conversation.userIds.includes(currentUser.id)) {
            return new NextResponse('Forbidden', { status: 403 });
        }

        const deletedConversation = await prisma.conversation.deleteMany({
            where: {
                id: conversationId,
                userIds: { hasSome: [currentUser.id] }
            }
        });

        return NextResponse.json(deletedConversation);

    } catch (error) {
        console.error('ERROR_CONVERSATION_DELETE', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}