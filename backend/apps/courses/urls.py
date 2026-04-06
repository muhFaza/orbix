"""URL configuration for the courses app."""

from django.urls import path
from rest_framework.routers import DefaultRouter

from . import views

app_name = "courses"

router = DefaultRouter()
router.register("courses", views.CourseViewSet, basename="course")

urlpatterns = router.urls + [
    path(
        "courses/<int:course_pk>/students/",
        views.CourseStudentsView.as_view(),
        name="course-students",
    ),
]
