"""Course and Enrollment models for Orbix LMS."""

from django.conf import settings
from django.db import models

from apps.core.models import BaseModel


class Course(BaseModel):
    """A course offered within a school."""

    school = models.ForeignKey(
        "schools.School",
        on_delete=models.CASCADE,
        related_name="courses",
    )
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="taught_courses",
    )
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, default="")
    code = models.CharField(max_length=20, help_text='e.g. "MATH-101"')
    grade_level = models.CharField(max_length=50, blank=True, default="")
    academic_year = models.CharField(max_length=20, blank=True, default="")
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["title"]
        unique_together = ("school", "code")

    def __str__(self):
        return f"{self.code} - {self.title}"


class Enrollment(BaseModel):
    """Links a student to a course."""

    class Status(models.TextChoices):
        ACTIVE = "active", "Active"
        DROPPED = "dropped", "Dropped"

    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE,
        related_name="enrollments",
    )
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="enrollments",
    )
    enrolled_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(
        max_length=10,
        choices=Status.choices,
        default=Status.ACTIVE,
    )

    class Meta:
        unique_together = ("course", "student")
        ordering = ["-enrolled_at"]

    def __str__(self):
        return f"{self.student.email} in {self.course.code}"
