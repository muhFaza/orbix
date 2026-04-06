"""Role-based DRF permission classes for Orbix LMS."""

from rest_framework.permissions import BasePermission


class IsAdmin(BasePermission):
    """Allow access only to users with the ADMIN role."""

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == "ADMIN"
        )


class IsTeacher(BasePermission):
    """Allow access only to users with the TEACHER role."""

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == "TEACHER"
        )


class IsStudent(BasePermission):
    """Allow access only to users with the STUDENT role."""

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == "STUDENT"
        )


class IsParent(BasePermission):
    """Allow access only to users with the PARENT role."""

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == "PARENT"
        )


class IsAdminOrTeacher(BasePermission):
    """Allow access to users with either ADMIN or TEACHER role."""

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role in ("ADMIN", "TEACHER")
        )


class IsSchoolMember(BasePermission):
    """Ensure the authenticated user belongs to the same school as the resource.

    For object-level checks, the resource must have a ``school`` attribute
    (either a direct FK or reachable via a related object).
    """

    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated

    def has_object_permission(self, request, view, obj):
        school = getattr(obj, "school", None)
        if school is None:
            return False
        return request.user.school_id == school.id
