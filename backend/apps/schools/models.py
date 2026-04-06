"""School model for multi-tenancy in Orbix LMS."""

from django.db import models


class School(models.Model):
    """Represents a school (tenant) in the system.

    Each school has its own isolated set of courses, users, etc.
    """

    name = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True)
    logo = models.ImageField(upload_to="logos/", null=True, blank=True)
    settings = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name
