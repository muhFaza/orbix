"""Admin configuration for the attendance app."""

from django.contrib import admin

from .models import AttendanceRecord, AttendanceSession


class AttendanceRecordInline(admin.TabularInline):
    model = AttendanceRecord
    extra = 0


@admin.register(AttendanceSession)
class AttendanceSessionAdmin(admin.ModelAdmin):
    list_display = ["course", "date", "created_by", "created_at"]
    list_filter = ["course__school", "date"]
    search_fields = ["course__title", "course__code"]
    inlines = [AttendanceRecordInline]


@admin.register(AttendanceRecord)
class AttendanceRecordAdmin(admin.ModelAdmin):
    list_display = ["session", "student", "status"]
    list_filter = ["status", "session__course__school"]
    search_fields = ["student__email"]
