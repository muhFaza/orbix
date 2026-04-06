"""Base model with common timestamp fields for all Orbix models."""

from django.db import models


class BaseModel(models.Model):
    """Abstract base model providing created_at and updated_at timestamps.

    All domain models (except User and School) should inherit from this.
    """

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True
