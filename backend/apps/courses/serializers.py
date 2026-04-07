"""Serializers for the courses app."""

from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import Course, Enrollment

User = get_user_model()


class CourseSerializer(serializers.ModelSerializer):
    """Full representation of a Course."""

    teacher_name = serializers.SerializerMethodField()
    enrolled_count = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            "id",
            "school",
            "teacher",
            "teacher_name",
            "title",
            "description",
            "code",
            "grade_level",
            "academic_year",
            "is_active",
            "enrolled_count",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "school", "enrolled_count", "created_at", "updated_at"]

    def get_teacher_name(self, obj) -> str:
        if not obj.teacher:
            return "Unassigned"
        return f"{obj.teacher.first_name} {obj.teacher.last_name}"

    def get_enrolled_count(self, obj) -> int:
        return obj.enrollments.filter(status="active").count()


class CourseCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating/updating a Course."""

    class Meta:
        model = Course
        fields = [
            "title",
            "description",
            "code",
            "grade_level",
            "academic_year",
            "is_active",
        ]

    def create(self, validated_data):
        user = self.context["request"].user
        validated_data["school"] = user.school
        validated_data["teacher"] = user
        return super().create(validated_data)


class EnrollmentSerializer(serializers.ModelSerializer):
    """Read representation of an Enrollment."""

    student_name = serializers.SerializerMethodField()
    student_email = serializers.CharField(source="student.email", read_only=True)

    class Meta:
        model = Enrollment
        fields = [
            "id",
            "course",
            "student",
            "student_name",
            "student_email",
            "enrolled_at",
            "status",
        ]
        read_only_fields = ["id", "enrolled_at"]

    def get_student_name(self, obj) -> str:
        return f"{obj.student.first_name} {obj.student.last_name}"
