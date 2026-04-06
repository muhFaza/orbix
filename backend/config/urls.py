"""Root URL configuration for Orbix LMS."""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("apps.accounts.urls", namespace="accounts-auth")),
    path("api/users/", include("apps.accounts.urls_users", namespace="accounts-users")),
    path("api/schools/", include("apps.schools.urls", namespace="schools")),
    path("api/", include("apps.core.urls", namespace="core")),
    path("api/", include("apps.courses.urls", namespace="courses")),
    path("api/", include("apps.attendance.urls", namespace="attendance")),
    path("api/", include("apps.assignments.urls", namespace="assignments")),
    path("api/", include("apps.forum.urls", namespace="forum")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
