"""Serializers for the schools app."""

from rest_framework import serializers

from .models import School


class SchoolSerializer(serializers.ModelSerializer):
    """Full representation of a School."""

    class Meta:
        model = School
        fields = [
            "id",
            "name",
            "slug",
            "logo",
            "settings",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "slug", "created_at", "updated_at"]
