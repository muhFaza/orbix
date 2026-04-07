"""Views for the assignments app."""

from django.db import IntegrityError, transaction
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.parsers import MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.permissions import IsAdminOrTeacher
from apps.courses.models import Course, Enrollment

from .models import Assignment, Submission
from .serializers import (
    AssignmentCreateSerializer,
    AssignmentSerializer,
    GradeSubmissionSerializer,
    SubmissionCreateSerializer,
    SubmissionSerializer,
)


class AssignmentListCreateView(APIView):
    """GET  /api/courses/:id/assignments/ -- list assignments.
    POST /api/courses/:id/assignments/ -- create assignment (teacher/admin).
    """

    permission_classes = [IsAuthenticated]

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsAuthenticated(), IsAdminOrTeacher()]
        return [IsAuthenticated()]

    def get(self, request, course_pk):
        assignments = Assignment.objects.filter(
            course_id=course_pk,
            course__school=request.user.school,
        ).select_related("created_by")

        context = {"request": request}

        # For parents: attach child submission data to avoid N+1
        if request.user.role == "PARENT":
            from apps.accounts.models import ParentStudent
            child_ids = list(
                ParentStudent.objects.filter(
                    parent=request.user,
                    student__school=request.user.school,
                ).values_list("student_id", flat=True)
            )

            # Verify at least one child is enrolled in this course
            if not Enrollment.objects.filter(
                course_id=course_pk, student_id__in=child_ids, status="active"
            ).exists():
                return Response(
                    {"detail": "None of your children are enrolled in this course."},
                    status=status.HTTP_403_FORBIDDEN,
                )

            child_id = request.query_params.get("child_id")
            if child_id:
                try:
                    child_id = int(child_id)
                except (ValueError, TypeError):
                    child_id = None
                if child_id and child_id in child_ids:
                    child_ids = [child_id]

            subs = Submission.objects.filter(
                assignment__course_id=course_pk,
                student_id__in=child_ids,
            ).select_related("student")

            child_submissions = {}
            for sub in subs:
                child_submissions.setdefault(sub.assignment_id, []).append(sub)
            context["child_submissions"] = child_submissions

        serializer = AssignmentSerializer(assignments, many=True, context=context)
        return Response(serializer.data)

    def post(self, request, course_pk):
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

        # Teachers can only create assignments for their own courses
        if request.user.role == "TEACHER" and (not course.teacher or course.teacher != request.user):
            return Response(
                {"detail": "You can only create assignments for your own courses."},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = AssignmentCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        assignment = serializer.save(
            course=course,
            created_by=request.user,
        )
        return Response(
            AssignmentSerializer(assignment).data,
            status=status.HTTP_201_CREATED,
        )


class SubmissionCreateView(APIView):
    """POST /api/assignments/:id/submit/ -- student submits work."""

    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser]

    def post(self, request, assignment_pk):
        assignment = Assignment.objects.filter(
            id=assignment_pk,
            course__school=request.user.school,
        ).first()

        if not assignment:
            return Response(
                {"detail": "Assignment not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if request.user.role != "STUDENT":
            return Response(
                {"detail": "Only students can submit assignments."},
                status=status.HTTP_403_FORBIDDEN,
            )

        if not Enrollment.objects.filter(
            course=assignment.course, student=request.user, status="active"
        ).exists():
            return Response(
                {"detail": "You are not enrolled in this course."},
                status=status.HTTP_403_FORBIDDEN,
            )

        try:
            with transaction.atomic():
                if Submission.objects.filter(
                    assignment=assignment, student=request.user
                ).exists():
                    return Response(
                        {"detail": "You have already submitted this assignment."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )

                serializer = SubmissionCreateSerializer(data=request.data)
                serializer.is_valid(raise_exception=True)
                submission = serializer.save(
                    assignment=assignment,
                    student=request.user,
                )
                return Response(
                    SubmissionSerializer(submission).data,
                    status=status.HTTP_201_CREATED,
                )
        except IntegrityError:
            return Response(
                {"detail": "You have already submitted this assignment."},
                status=status.HTTP_400_BAD_REQUEST,
            )


class SubmissionListView(APIView):
    """GET /api/assignments/:id/submissions/ — list submissions for an assignment."""

    permission_classes = [IsAuthenticated]

    def get(self, request, assignment_pk):
        if not request.user.school:
            return Response({"detail": "No school assigned."}, status=status.HTTP_403_FORBIDDEN)

        assignment = Assignment.objects.filter(
            id=assignment_pk, course__school=request.user.school
        ).select_related("course__teacher").first()
        if not assignment:
            return Response({"detail": "Assignment not found."}, status=status.HTTP_404_NOT_FOUND)

        if request.user.role == "TEACHER":
            if not assignment.course.teacher or assignment.course.teacher != request.user:
                return Response({"detail": "Not your course."}, status=status.HTTP_403_FORBIDDEN)
            submissions = Submission.objects.filter(assignment=assignment).select_related("student")
        elif request.user.role == "PARENT":
            from apps.accounts.models import ParentStudent
            child_ids = ParentStudent.objects.filter(
                parent=request.user,
                student__school=request.user.school,
            ).values_list("student_id", flat=True)
            submissions = Submission.objects.filter(
                assignment=assignment, student_id__in=child_ids
            ).select_related("student")
        elif request.user.role == "STUDENT":
            submissions = Submission.objects.filter(
                assignment=assignment, student=request.user
            ).select_related("student")
        elif request.user.role == "ADMIN":
            submissions = Submission.objects.filter(assignment=assignment).select_related("student")
        else:
            return Response({"detail": "Forbidden."}, status=status.HTTP_403_FORBIDDEN)

        serializer = SubmissionSerializer(submissions, many=True)
        return Response(serializer.data)


class GradeSubmissionView(APIView):
    """PATCH /api/assignments/:id/submissions/:sid/ -- teacher grades a submission."""

    permission_classes = [IsAuthenticated, IsAdminOrTeacher]

    def patch(self, request, assignment_pk, submission_pk):
        # Build filter based on role: teachers can only grade their own courses
        filters = {
            "id": submission_pk,
            "assignment_id": assignment_pk,
            "assignment__course__school": request.user.school,
        }
        if request.user.role == "TEACHER":
            filters["assignment__course__teacher"] = request.user

        submission = Submission.objects.select_related("assignment").filter(
            **filters
        ).first()

        if not submission:
            return Response(
                {"detail": "Submission not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = GradeSubmissionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        score = serializer.validated_data["score"]
        if score < 0 or score > submission.assignment.max_score:
            return Response(
                {"detail": f"Score must be between 0 and {submission.assignment.max_score}."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        submission.score = score
        submission.feedback = serializer.validated_data.get("feedback", "")
        submission.graded_at = timezone.now()
        submission.save(update_fields=["score", "feedback", "graded_at", "updated_at"])

        return Response(SubmissionSerializer(submission).data)
