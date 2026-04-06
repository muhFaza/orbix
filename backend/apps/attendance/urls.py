"""URL configuration for the attendance app."""

from django.urls import path

from . import views

app_name = "attendance"

urlpatterns = [
    path(
        "courses/<int:course_pk>/attendance/",
        views.AttendanceSessionListCreateView.as_view(),
        name="attendance-list-create",
    ),
    path(
        "courses/<int:course_pk>/attendance/summary/",
        views.AttendanceSummaryView.as_view(),
        name="attendance-summary",
    ),
]
