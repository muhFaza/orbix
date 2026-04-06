"""Views for the attendance app."""

from django.db import transaction
from django.db.models import Count, Q
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import ParentStudent
from apps.core.permissions import IsAdminOrTeacher
from apps.courses.models import Course, Enrollment

from .models import AttendanceRecord, AttendanceSession
from .serializers import (
    AttendanceSessionSerializer,
    AttendanceSummarySerializer,
    CreateAttendanceSessionSerializer,
)


class AttendanceSessionListCreateView(APIView):
    """POST /api/courses/:id/attendance/  -- create session + records.
    GET  /api/courses/:id/attendance/  -- list sessions for a course.

    Returns a flat JSON array (no pagination wrapper).
    """

    # permission_classes handled by get_permissions() (WARNING 12)

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsAuthenticated(), IsAdminOrTeacher()]
        return [IsAuthenticated()]

    def get(self, request, course_pk):
        if not request.user.school:
            return Response(
                {"detail": "No school assigned."}, status=status.HTTP_403_FORBIDDEN
            )

        sessions = (
            AttendanceSession.objects.filter(
                course_id=course_pk,
                course__school=request.user.school,
            )
            .select_related("created_by")
            .prefetch_related("records__student")
        )

        # CRITICAL 5: teachers can only see their own courses
        if request.user.role == "TEACHER":
            sessions = sessions.filter(course__teacher=request.user)

        serializer = AttendanceSessionSerializer(sessions, many=True)
        return Response(serializer.data)

    def post(self, request, course_pk):
        if not request.user.school:
            return Response(
                {"detail": "No school assigned."}, status=status.HTTP_403_FORBIDDEN
            )

        # Verify the course belongs to the user's school
        course = Course.objects.filter(
            id=course_pk,
            school=request.user.school,
        ).first()

        if not course:
            return Response(
                {"detail": "Course not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        # Teachers can only record attendance for their own courses
        if request.user.role == "TEACHER" and course.teacher != request.user:
            return Response(
                {"detail": "You can only record attendance for your own courses."},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = CreateAttendanceSessionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # Validate that all student IDs are enrolled in the course
        student_ids = [r["student"] for r in serializer.validated_data["records"]]
        enrolled_ids = set(
            Enrollment.objects.filter(
                course=course,
                student_id__in=student_ids,
                status="active",
            ).values_list("student_id", flat=True)
        )
        invalid = set(student_ids) - enrolled_ids
        if invalid:
            return Response(
                {"detail": "Some students are not enrolled in this course."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # CRITICAL 4: atomic transaction to prevent race conditions
        with transaction.atomic():
            session, created = AttendanceSession.objects.select_for_update().get_or_create(
                course=course,
                date=serializer.validated_data["date"],
                defaults={"created_by": request.user},
            )

            if not created:
                session.records.all().delete()

            records = []
            for record_data in serializer.validated_data["records"]:
                records.append(
                    AttendanceRecord(
                        session=session,
                        student_id=record_data["student"],
                        status=record_data["status"],
                    )
                )
            AttendanceRecord.objects.bulk_create(records)

        # WARNING 16: avoid N+1 by re-fetching with prefetch
        session = (
            AttendanceSession.objects.select_related("created_by")
            .prefetch_related("records__student")
            .get(pk=session.pk)
        )
        output = AttendanceSessionSerializer(session)
        return Response(output.data, status=status.HTTP_201_CREATED)


class AttendanceSummaryView(APIView):
    """GET /api/courses/:id/attendance/summary/ -- per-student summary.

    Returns a flat JSON array (no pagination wrapper).
    """

    permission_classes = [IsAuthenticated]

    def get(self, request, course_pk):
        if not request.user.school:
            return Response(
                {"detail": "No school assigned."}, status=status.HTTP_403_FORBIDDEN
            )

        # CRITICAL 5: verify course exists and belongs to user's school
        course = Course.objects.filter(
            id=course_pk, school=request.user.school
        ).first()
        if not course:
            return Response(
                {"detail": "Course not found."}, status=status.HTTP_404_NOT_FOUND
            )
        if request.user.role == "TEACHER" and course.teacher != request.user:
            return Response(
                {"detail": "Not your course."}, status=status.HTTP_403_FORBIDDEN
            )

        total_sessions = AttendanceSession.objects.filter(course=course).count()

        if total_sessions == 0:
            return Response([])

        students_qs = AttendanceRecord.objects.filter(session__course=course)

        # Role-based filtering: students see only their own, parents see their children
        if request.user.role == "STUDENT":
            students_qs = students_qs.filter(student=request.user)
        elif request.user.role == "PARENT":
            # WARNING 15: scope parent-student links to same school
            child_ids = ParentStudent.objects.filter(
                parent=request.user,
                student__school=request.user.school,
            ).values_list("student_id", flat=True)
            students_qs = students_qs.filter(student_id__in=child_ids)
        # TEACHER and ADMIN see all students (no additional filter)

        students = students_qs.values(
            "student__id", "student__first_name", "student__last_name"
        ).annotate(
            present=Count("id", filter=Q(status="PRESENT")),
            absent=Count("id", filter=Q(status="ABSENT")),
            late=Count("id", filter=Q(status="LATE")),
            excused=Count("id", filter=Q(status="EXCUSED")),
        )

        results = []
        for s in students:
            present = s["present"]
            absent = s["absent"]
            late = s["late"]
            excused = s["excused"]
            results.append(
                {
                    "student_id": s["student__id"],
                    "student_name": f"{s['student__first_name']} {s['student__last_name']}",
                    "total_sessions": total_sessions,
                    "present": present,
                    "absent": absent,
                    "late": late,
                    "excused": excused,
                    "attendance_rate": round(
                        (present + late) / total_sessions * 100, 1
                    )
                    if total_sessions > 0
                    else 0.0,
                }
            )

        serializer = AttendanceSummarySerializer(results, many=True)
        return Response(serializer.data)
