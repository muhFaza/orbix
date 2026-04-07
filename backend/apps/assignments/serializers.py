"""Serializers for the assignments app."""

from rest_framework import serializers

from .models import Assignment, Submission


class AssignmentSerializer(serializers.ModelSerializer):
    """Full representation of an Assignment."""

    created_by_name = serializers.SerializerMethodField()
    submission_count = serializers.SerializerMethodField()
    child_submission_status = serializers.SerializerMethodField()

    class Meta:
        model = Assignment
        fields = [
            "id",
            "course",
            "title",
            "description",
            "due_date",
            "max_score",
            "created_by",
            "created_by_name",
            "submission_count",
            "child_submission_status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "course", "created_by", "created_at", "updated_at"]

    def get_created_by_name(self, obj) -> str:
        if not obj.created_by:
            return "Unknown"
        return f"{obj.created_by.first_name} {obj.created_by.last_name}"

    def get_submission_count(self, obj) -> int:
        return obj.submissions.count()

    def get_child_submission_status(self, obj):
        subs = self.context.get("child_submissions", {}).get(obj.id, [])
        if not subs:
            return None
        return [
            {
                "student_id": s.student_id,
                "student_name": f"{s.student.first_name} {s.student.last_name}",
                "submitted_at": s.submitted_at.isoformat() if s.submitted_at else None,
                "score": float(s.score) if s.score is not None else None,
                "graded_at": s.graded_at.isoformat() if s.graded_at else None,
            }
            for s in subs
        ]


class AssignmentCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating/updating an Assignment."""

    class Meta:
        model = Assignment
        fields = ["title", "description", "due_date", "max_score"]


class SubmissionSerializer(serializers.ModelSerializer):
    """Full representation of a Submission."""

    student_name = serializers.SerializerMethodField()

    class Meta:
        model = Submission
        fields = [
            "id",
            "assignment",
            "student",
            "student_name",
            "file",
            "submitted_at",
            "score",
            "feedback",
            "graded_at",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "assignment",
            "student",
            "submitted_at",
            "created_at",
            "updated_at",
        ]

    def get_student_name(self, obj) -> str:
        return f"{obj.student.first_name} {obj.student.last_name}"


class SubmissionCreateSerializer(serializers.ModelSerializer):
    """Serializer for a student submitting work."""

    ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx", ".txt", ".zip", ".png", ".jpg", ".jpeg"]
    MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB

    class Meta:
        model = Submission
        fields = ["file"]

    def validate_file(self, value):
        import os

        ext = os.path.splitext(value.name)[1].lower()
        if ext not in self.ALLOWED_EXTENSIONS:
            raise serializers.ValidationError(
                f"File type '{ext}' not allowed. Allowed: {', '.join(self.ALLOWED_EXTENSIONS)}"
            )
        if value.size > self.MAX_FILE_SIZE:
            raise serializers.ValidationError("File size exceeds 10 MB limit.")
        return value


class GradeSubmissionSerializer(serializers.Serializer):
    """Serializer for a teacher grading a submission."""

    score = serializers.DecimalField(max_digits=6, decimal_places=2)
    feedback = serializers.CharField(required=False, allow_blank=True, default="")
