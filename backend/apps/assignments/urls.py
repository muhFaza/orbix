"""URL configuration for the assignments app."""

from django.urls import path

from . import views

app_name = "assignments"

urlpatterns = [
    path(
        "courses/<int:course_pk>/assignments/",
        views.AssignmentListCreateView.as_view(),
        name="assignment-list-create",
    ),
    path(
        "assignments/<int:assignment_pk>/submit/",
        views.SubmissionCreateView.as_view(),
        name="submission-create",
    ),
    path(
        "assignments/<int:assignment_pk>/submissions/",
        views.SubmissionListView.as_view(),
        name="submission-list",
    ),
    path(
        "assignments/<int:assignment_pk>/submissions/<int:submission_pk>/",
        views.GradeSubmissionView.as_view(),
        name="submission-grade",
    ),
]
