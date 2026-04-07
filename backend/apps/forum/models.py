"""Forum models (Thread, Reply) for Orbix LMS."""

from django.conf import settings
from django.db import models

from apps.core.models import BaseModel


class Thread(BaseModel):
    """A discussion thread within a course."""

    course = models.ForeignKey(
        "courses.Course",
        on_delete=models.CASCADE,
        related_name="threads",
    )
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="threads",
    )
    title = models.CharField(max_length=255)
    body = models.TextField()
    is_pinned = models.BooleanField(default=False)

    class Meta:
        ordering = ["-is_pinned", "-created_at"]

    def __str__(self):
        return self.title


class Reply(BaseModel):
    """A reply to a forum thread."""

    thread = models.ForeignKey(
        Thread,
        on_delete=models.CASCADE,
        related_name="replies",
    )
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="replies",
    )
    body = models.TextField()

    class Meta:
        ordering = ["created_at"]
        verbose_name_plural = "Replies"

    def __str__(self):
        return f"Reply by {self.author.email} on {self.thread.title}"
