"""Admin configuration for the forum app."""

from django.contrib import admin

from .models import Reply, Thread


class ReplyInline(admin.TabularInline):
    model = Reply
    extra = 0


@admin.register(Thread)
class ThreadAdmin(admin.ModelAdmin):
    list_display = ["title", "course", "author", "is_pinned", "created_at"]
    list_filter = ["course__school", "is_pinned"]
    search_fields = ["title", "body", "author__email"]
    inlines = [ReplyInline]


@admin.register(Reply)
class ReplyAdmin(admin.ModelAdmin):
    list_display = ["thread", "author", "created_at"]
    list_filter = ["thread__course__school"]
    search_fields = ["body", "author__email"]
