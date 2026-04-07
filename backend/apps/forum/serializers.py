"""Serializers for the forum app."""

from rest_framework import serializers

from .models import Reply, Thread


class ReplySerializer(serializers.ModelSerializer):
    """Full representation of a Reply."""

    author_name = serializers.SerializerMethodField()

    class Meta:
        model = Reply
        fields = [
            "id",
            "thread",
            "author",
            "author_name",
            "body",
            "created_at",
        ]
        read_only_fields = ["id", "thread", "author", "created_at"]

    def get_author_name(self, obj) -> str:
        if not obj.author:
            return "Deleted User"
        return f"{obj.author.first_name} {obj.author.last_name}"


class ReplyCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating a Reply."""

    class Meta:
        model = Reply
        fields = ["body"]


class ThreadSerializer(serializers.ModelSerializer):
    """Full representation of a Thread."""

    author_name = serializers.SerializerMethodField()
    reply_count = serializers.SerializerMethodField()

    class Meta:
        model = Thread
        fields = [
            "id",
            "course",
            "author",
            "author_name",
            "title",
            "body",
            "is_pinned",
            "reply_count",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "course", "author", "created_at", "updated_at"]

    def get_author_name(self, obj) -> str:
        if not obj.author:
            return "Deleted User"
        return f"{obj.author.first_name} {obj.author.last_name}"

    def get_reply_count(self, obj) -> int:
        return obj.replies.count()


class ThreadCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating a Thread."""

    class Meta:
        model = Thread
        fields = ["title", "body", "is_pinned"]
