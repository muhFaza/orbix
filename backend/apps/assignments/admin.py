"""Admin configuration for the assignments app."""

from django.contrib import admin

from .models import Assignment, Submission


@admin.register(Assignment)
class AssignmentAdmin(admin.ModelAdmin):
    list_display = ["title", "course", "due_date", "max_score", "created_by"]
    list_filter = ["course__school", "due_date"]
    search_fields = ["title", "course__title", "course__code"]


@admin.register(Submission)
class SubmissionAdmin(admin.ModelAdmin):
    list_display = ["student", "assignment", "submitted_at", "score", "graded_at"]
    list_filter = ["assignment__course__school", "graded_at"]
    search_fields = ["student__email", "assignment__title"]
