"""URL configuration for the forum app."""

from django.urls import path

from . import views

app_name = "forum"

urlpatterns = [
    path(
        "courses/<int:course_pk>/threads/",
        views.ThreadListCreateView.as_view(),
        name="thread-list-create",
    ),
    path(
        "threads/<int:thread_pk>/replies/",
        views.ReplyListCreateView.as_view(),
        name="reply-list-create",
    ),
]
