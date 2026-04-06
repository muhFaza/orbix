"""Attendance models for Orbix LMS."""

from django.conf import settings
from django.db import models

from apps.core.models import BaseModel


class AttendanceSession(BaseModel):
    """A single attendance session for a course on a specific date."""

    course = models.ForeignKey(
        "courses.Course",
        on_delete=models.CASCADE,
        related_name="attendance_sessions",
    )
    date = models.DateField()
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="created_sessions",
    )

    class Meta:
        unique_together = ("course", "date")
        ordering = ["-date"]

    def __str__(self):
        return f"{self.course.code} - {self.date}"


class AttendanceRecord(BaseModel):
    """Individual attendance record for a student within a session."""

    class Status(models.TextChoices):
        PRESENT = "PRESENT", "Present"
        ABSENT = "ABSENT", "Absent"
        LATE = "LATE", "Late"
        EXCUSED = "EXCUSED", "Excused"

    session = models.ForeignKey(
        AttendanceSession,
        on_delete=models.CASCADE,
        related_name="records",
    )
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="attendance_records",
    )
    status = models.CharField(
        max_length=10,
        choices=Status.choices,
        default=Status.PRESENT,
    )

    class Meta:
        unique_together = ("session", "student")
        ordering = ["student__last_name", "student__first_name"]

    def __str__(self):
        return f"{self.student.email} - {self.session.date} - {self.status}"
