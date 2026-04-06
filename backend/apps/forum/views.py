"""Views for the forum app."""

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Reply, Thread
from .serializers import (
    ReplyCreateSerializer,
    ReplySerializer,
    ThreadCreateSerializer,
    ThreadSerializer,
)


class ThreadListCreateView(APIView):
    """GET  /api/courses/:id/threads/ -- list threads for a course.
    POST /api/courses/:id/threads/ -- create a new thread.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request, course_pk):
        threads = Thread.objects.filter(
            course_id=course_pk,
            course__school=request.user.school,
        ).select_related("author")
        serializer = ThreadSerializer(threads, many=True)
        return Response(serializer.data)

    def post(self, request, course_pk):
        serializer = ThreadCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        thread = serializer.save(
            course_id=course_pk,
            author=request.user,
        )
        return Response(
            ThreadSerializer(thread).data,
            status=status.HTTP_201_CREATED,
        )


class ReplyListCreateView(APIView):
    """GET  /api/threads/:id/replies/ -- list replies for a thread.
    POST /api/threads/:id/replies/ -- create a reply.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request, thread_pk):
        replies = Reply.objects.filter(
            thread_id=thread_pk,
            thread__course__school=request.user.school,
        ).select_related("author")
        serializer = ReplySerializer(replies, many=True)
        return Response(serializer.data)

    def post(self, request, thread_pk):
        # Verify the thread belongs to the user's school
        thread = Thread.objects.filter(
            id=thread_pk,
            course__school=request.user.school,
        ).first()

        if not thread:
            return Response(
                {"detail": "Thread not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = ReplyCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        reply = serializer.save(
            thread=thread,
            author=request.user,
        )
        return Response(
            ReplySerializer(reply).data,
            status=status.HTTP_201_CREATED,
        )
