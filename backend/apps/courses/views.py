"""Views for the courses app."""

from django.contrib.auth import get_user_model
from rest_framework import generics, viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.core.mixins import SchoolFilterMixin
from apps.core.permissions import IsAdminOrTeacher

from .models import Course, Enrollment
from .serializers import (
    CourseCreateSerializer,
    CourseSerializer,
    EnrollmentSerializer,
)

User = get_user_model()


class CourseViewSet(SchoolFilterMixin, viewsets.ModelViewSet):
    """CRUD for courses.

    - Admin/Teacher: can create / update / delete
    - Students: can list/retrieve courses they are enrolled in
    """

    queryset = Course.objects.select_related("teacher", "school")
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return CourseCreateSerializer
        return CourseSerializer

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy"):
            return [IsAuthenticated(), IsAdminOrTeacher()]
        return [IsAuthenticated()]

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if user.role == "STUDENT":
            return qs.filter(enrollments__student=user, enrollments__status="active")
        if user.role == "TEACHER":
            return qs.filter(teacher=user)
        if user.role == "PARENT":
            from apps.accounts.models import ParentStudent
            child_ids = ParentStudent.objects.filter(parent=user).values_list("student_id", flat=True)
            return qs.filter(enrollments__student__in=child_ids, enrollments__status="active").distinct()
        # ADMIN sees all courses in the school (already filtered by mixin)
        return qs

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        # Return full representation with computed fields
        response_serializer = CourseSerializer(serializer.instance)
        return Response(response_serializer.data, status=201)


class CourseStudentsView(generics.ListAPIView):
    """GET /api/courses/:id/students/ -- enrolled students for a course."""

    serializer_class = EnrollmentSerializer
    permission_classes = [IsAuthenticated, IsAdminOrTeacher]
    pagination_class = None

    def get_queryset(self):
        return Enrollment.objects.filter(
            course_id=self.kwargs["course_pk"],
            course__school=self.request.user.school,
            status="active",
        ).select_related("student")
