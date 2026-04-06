"""URL configuration for the schools app."""

from django.urls import path

from . import views

app_name = "schools"

urlpatterns = [
    path("me/", views.SchoolMeView.as_view(), name="school-me"),
]
