"""Auth-related URL configuration (mounted at /api/auth/)."""

from django.urls import path

from . import views

app_name = "accounts-auth"

urlpatterns = [
    path("login/", views.LoginView.as_view(), name="login"),
    path("refresh/", views.RefreshView.as_view(), name="refresh"),
    path("logout/", views.LogoutView.as_view(), name="logout"),
]
