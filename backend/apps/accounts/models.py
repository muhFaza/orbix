"""Custom User model and ParentStudent relationship for Orbix LMS."""

from django.contrib.auth.models import AbstractUser
from django.db import models

from .managers import UserManager


class User(AbstractUser):
    """Custom user model using email as the unique identifier.

    Roles control permissions across the entire platform:
    - ADMIN: school administrator
    - TEACHER: instructor
    - STUDENT: learner
    - PARENT: guardian linked to one or more students
    """

    class Role(models.TextChoices):
        ADMIN = "ADMIN", "Admin"
        TEACHER = "TEACHER", "Teacher"
        STUDENT = "STUDENT", "Student"
        PARENT = "PARENT", "Parent"

    # Remove username field entirely; use email for login
    username = None
    email = models.EmailField("email address", unique=True)

    first_name = models.CharField(max_length=150)
    last_name = models.CharField(max_length=150)
    avatar = models.ImageField(upload_to="avatars/", null=True, blank=True)
    role = models.CharField(
        max_length=10,
        choices=Role.choices,
        default=Role.STUDENT,
    )
    school = models.ForeignKey(
        "schools.School",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="members",
    )

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["first_name", "last_name"]

    objects = UserManager()

    class Meta:
        ordering = ["last_name", "first_name"]

    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.email})"


class ParentStudent(models.Model):
    """Links a parent user to a student user."""

    parent = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="children_links",
        limit_choices_to={"role": "PARENT"},
    )
    student = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="parent_links",
        limit_choices_to={"role": "STUDENT"},
    )

    class Meta:
        unique_together = ("parent", "student")
        verbose_name = "Parent-Student Link"
        verbose_name_plural = "Parent-Student Links"

    def __str__(self):
        return f"{self.parent.email} -> {self.student.email}"

    def clean(self):
        from django.core.exceptions import ValidationError

        if self.parent.school_id != self.student.school_id:
            raise ValidationError("Parent and student must belong to the same school.")

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)
