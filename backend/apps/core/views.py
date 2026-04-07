"""Core views for Orbix LMS."""

from django.db.models import Count, Q, Avg
from django.utils import timezone
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import ParentStudent
from apps.assignments.models import Assignment, Submission
from apps.attendance.models import AttendanceRecord
from apps.courses.models import Course, Enrollment


class DashboardView(APIView):
    """Return role-specific summary stats for the dashboard."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        role = user.role
        school = user.school

        if role == "ADMIN":
            stats = self._admin_stats(school)
        elif role == "TEACHER":
            stats = self._teacher_stats(user)
        elif role == "STUDENT":
            stats = self._student_stats(user)
        elif role == "PARENT":
            child_id = request.query_params.get("child_id")
            if child_id is not None:
                try:
                    int(child_id)
                except (ValueError, TypeError):
                    return Response(
                        {"detail": "child_id must be a number."},
                        status=400,
                    )
            stats = self._parent_stats(user, child_id=child_id)
        else:
            stats = {}

        return Response({"stats": stats})

    def _admin_stats(self, school):
        total_courses = Course.objects.filter(school=school).count()
        active_students = (
            Enrollment.objects.filter(course__school=school, status="active")
            .values("student")
            .distinct()
            .count()
        )
        attendance_rate = self._calc_attendance_rate(
            AttendanceRecord.objects.filter(session__course__school=school)
        )
        pending_assignments = Assignment.objects.filter(
            course__school=school, due_date__gte=timezone.now()
        ).count()
        return {
            "total_courses": total_courses,
            "attendance_rate": attendance_rate,
            "pending_assignments": pending_assignments,
            "active_students": active_students,
        }

    def _teacher_stats(self, user):
        courses = Course.objects.filter(teacher=user)
        total_courses = courses.count()
        active_students = (
            Enrollment.objects.filter(course__in=courses, status="active")
            .values("student")
            .distinct()
            .count()
        )
        attendance_rate = self._calc_attendance_rate(
            AttendanceRecord.objects.filter(session__course__in=courses)
        )
        pending_assignments = Assignment.objects.filter(
            course__in=courses, due_date__gte=timezone.now()
        ).count()
        return {
            "total_courses": total_courses,
            "attendance_rate": attendance_rate,
            "pending_assignments": pending_assignments,
            "active_students": active_students,
        }

    def _student_stats(self, user):
        enrolled_courses = Course.objects.filter(
            enrollments__student=user, enrollments__status="active"
        )
        total_courses = enrolled_courses.count()
        attendance_rate = self._calc_attendance_rate(
            AttendanceRecord.objects.filter(student=user)
        )
        pending_assignments = Assignment.objects.filter(
            course__in=enrolled_courses, due_date__gte=timezone.now()
        ).exclude(submissions__student=user).count()
        active_students = 0  # not relevant for students
        return {
            "total_courses": total_courses,
            "attendance_rate": attendance_rate,
            "pending_assignments": pending_assignments,
            "active_students": active_students,
        }

    def _parent_stats(self, user, child_id=None):
        school = user.school
        children = list(
            ParentStudent.objects.filter(
                parent=user, student__school=school
            ).values_list("student", flat=True)
        )
        # Optionally narrow to a single child
        if child_id:
            try:
                child_id = int(child_id)
            except (ValueError, TypeError):
                child_id = None
            if child_id and child_id in children:
                children = [child_id]

        enrolled_courses = Course.objects.filter(
            school=school,
            enrollments__student__in=children,
            enrollments__status="active",
        ).distinct()
        total_courses = enrolled_courses.count()
        attendance_rate = self._calc_attendance_rate(
            AttendanceRecord.objects.filter(
                student__in=children, session__course__school=school
            )
        )
        pending_assignments = Assignment.objects.filter(
            course__in=enrolled_courses, due_date__gte=timezone.now()
        ).exclude(submissions__student__in=children).count()
        active_students = len(children)
        return {
            "total_courses": total_courses,
            "attendance_rate": attendance_rate,
            "pending_assignments": pending_assignments,
            "active_students": active_students,
        }

    @staticmethod
    def _calc_attendance_rate(records_qs):
        total = records_qs.count()
        if total == 0:
            return 0.0
        present = records_qs.filter(status__in=["PRESENT", "LATE"]).count()
        return round((present / total) * 100, 1)
