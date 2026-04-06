"""Admin configuration for the courses app."""

from django.contrib import admin

from .models import Course, Enrollment


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ["code", "title", "teacher", "school", "is_active", "created_at"]
    list_filter = ["school", "is_active", "grade_level", "academic_year"]
    search_fields = ["title", "code", "teacher__email"]


@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ["student", "course", "status", "enrolled_at"]
    list_filter = ["status", "course__school"]
    search_fields = ["student__email", "course__title"]
