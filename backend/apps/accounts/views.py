"""Views for authentication and user management."""

from django.contrib.auth import get_user_model
from rest_framework import generics, status
from rest_framework.parsers import MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from apps.core.permissions import IsAdmin

from .serializers import (
    BulkImportSerializer,
    ChildSerializer,
    InviteUserSerializer,
    UserMeSerializer,
    UserSerializer,
)

User = get_user_model()


# ── Auth views ──────────────────────────────────────────────────────────────


class LoginView(TokenObtainPairView):
    """POST /api/auth/login/ -- returns access + refresh JWT."""

    permission_classes = [AllowAny]


class RefreshView(TokenRefreshView):
    """POST /api/auth/refresh/ -- refresh the access token."""

    permission_classes = [AllowAny]


class LogoutView(APIView):
    """POST /api/auth/logout/ -- blacklist the refresh token."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")
            if not refresh_token:
                return Response(
                    {"detail": "Refresh token is required."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response(
                {"detail": "Successfully logged out."},
                status=status.HTTP_205_RESET_CONTENT,
            )
        except Exception:
            return Response(
                {"detail": "Invalid or expired token."},
                status=status.HTTP_400_BAD_REQUEST,
            )


# ── User views ──────────────────────────────────────────────────────────────


class UserMeView(generics.RetrieveUpdateAPIView):
    """GET/PATCH /api/users/me/ -- current user profile."""

    serializer_class = UserMeSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


class UserListView(generics.ListAPIView):
    """GET /api/users/ -- list all users in the admin's school."""

    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_queryset(self):
        return User.objects.filter(school=self.request.user.school)


class InviteUserView(APIView):
    """POST /api/users/invite/ -- create a new user (admin only).

    This is a placeholder for a real invitation flow (email sending, etc.).
    """

    permission_classes = [IsAuthenticated, IsAdmin]

    def post(self, request):
        serializer = InviteUserSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(
            UserSerializer(user).data,
            status=status.HTTP_201_CREATED,
        )


class BulkImportView(APIView):
    """POST /api/users/bulk-import/ -- CSV upload to create users (admin only)."""

    permission_classes = [IsAuthenticated, IsAdmin]
    parser_classes = [MultiPartParser]

    def post(self, request):
        serializer = BulkImportSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        result = serializer.save()
        return Response(result, status=status.HTTP_201_CREATED)


class MyChildrenView(generics.ListAPIView):
    """GET /api/users/me/children/ — list parent's linked children."""

    serializer_class = ChildSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        if self.request.user.role != "PARENT":
            return User.objects.none()
        return User.objects.filter(
            parent_links__parent=self.request.user,
            school=self.request.user.school,
        )
