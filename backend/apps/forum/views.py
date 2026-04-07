"""Views for the forum app."""

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.courses.models import Course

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
        if not request.user.school:
            return Response({"detail": "No school assigned."}, status=status.HTTP_403_FORBIDDEN)

        threads = Thread.objects.filter(
            course_id=course_pk,
            course__school=request.user.school,
        ).select_related("author")
        serializer = ThreadSerializer(threads, many=True)
        return Response(serializer.data)

    def post(self, request, course_pk):
        if not request.user.school:
            return Response({"detail": "No school assigned."}, status=status.HTTP_403_FORBIDDEN)

        course = Course.objects.filter(id=course_pk, school=request.user.school).first()
        if not course:
            return Response({"detail": "Course not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = ThreadCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        thread = serializer.save(course=course, author=request.user)

        # W3: Only teachers/admins can pin threads
        if request.user.role not in ("TEACHER", "ADMIN") and thread.is_pinned:
            thread.is_pinned = False
            thread.save(update_fields=["is_pinned"])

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
        if not request.user.school:
            return Response({"detail": "No school assigned."}, status=status.HTTP_403_FORBIDDEN)

        replies = Reply.objects.filter(
            thread_id=thread_pk,
            thread__course__school=request.user.school,
        ).select_related("author")
        serializer = ReplySerializer(replies, many=True)
        return Response(serializer.data)

    def post(self, request, thread_pk):
        if not request.user.school:
            return Response({"detail": "No school assigned."}, status=status.HTTP_403_FORBIDDEN)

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
        reply = serializer.save(thread=thread, author=request.user)
        return Response(
            ReplySerializer(reply).data,
            status=status.HTTP_201_CREATED,
        )
