"""Serializers for the attendance app."""

from rest_framework import serializers

from .models import AttendanceRecord, AttendanceSession


class AttendanceRecordSerializer(serializers.ModelSerializer):
    """Single attendance record within a session."""

    student_name = serializers.SerializerMethodField()

    class Meta:
        model = AttendanceRecord
        fields = ["id", "student", "student_name", "status"]
        read_only_fields = ["id"]

    def get_student_name(self, obj) -> str:
        return f"{obj.student.first_name} {obj.student.last_name}"


class AttendanceRecordInputSerializer(serializers.Serializer):
    """Input format for a single attendance record when creating a session."""

    student = serializers.IntegerField()
    status = serializers.ChoiceField(choices=AttendanceRecord.Status.choices)


class AttendanceSessionSerializer(serializers.ModelSerializer):
    """Full representation of an attendance session with its records."""

    records = AttendanceRecordSerializer(many=True, read_only=True)
    created_by_name = serializers.SerializerMethodField()

    class Meta:
        model = AttendanceSession
        fields = [
            "id",
            "course",
            "date",
            "created_by",
            "created_by_name",
            "records",
            "created_at",
        ]
        read_only_fields = ["id", "course", "created_by", "created_at"]

    def get_created_by_name(self, obj) -> str:
        return f"{obj.created_by.first_name} {obj.created_by.last_name}"


class CreateAttendanceSessionSerializer(serializers.Serializer):
    """Serializer for creating an attendance session with records in one request.

    Expected payload::

        {
            "date": "2025-01-15",
            "records": [
                {"student": 1, "status": "PRESENT"},
                {"student": 2, "status": "ABSENT"},
            ]
        }
    """

    date = serializers.DateField()
    records = AttendanceRecordInputSerializer(many=True)

    def validate_records(self, value):
        if not value:
            raise serializers.ValidationError("At least one record is required.")
        student_ids = [r["student"] for r in value]
        if len(student_ids) != len(set(student_ids)):
            raise serializers.ValidationError("Duplicate student IDs are not allowed.")
        return value


class AttendanceSummarySerializer(serializers.Serializer):
    """Per-student attendance summary."""

    student_id = serializers.IntegerField()
    student_name = serializers.CharField()
    total_sessions = serializers.IntegerField()
    present = serializers.IntegerField()
    absent = serializers.IntegerField()
    late = serializers.IntegerField()
    excused = serializers.IntegerField()
    attendance_rate = serializers.FloatField()
