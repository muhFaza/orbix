"""User management URL configuration (mounted at /api/users/)."""

from django.urls import path

from . import views

app_name = "accounts-users"

urlpatterns = [
    path("me/children/", views.MyChildrenView.as_view(), name="user-me-children"),
    path("me/", views.UserMeView.as_view(), name="user-me"),
    path("", views.UserListView.as_view(), name="user-list"),
    path("invite/", views.InviteUserView.as_view(), name="user-invite"),
    path("bulk-import/", views.BulkImportView.as_view(), name="user-bulk-import"),
]
