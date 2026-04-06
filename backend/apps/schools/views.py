"""Views for the schools app."""

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import School
from .serializers import SchoolSerializer


class SchoolMeView(APIView):
    """GET/PATCH the current user's school.

    GET  /api/schools/me/ -> school info
    PATCH /api/schools/me/ -> update school settings (admin only)
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):
        school = request.user.school
        if school is None:
            return Response(
                {"detail": "You are not associated with any school."},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = SchoolSerializer(school)
        return Response(serializer.data)

    def patch(self, request):
        school = request.user.school
        if school is None:
            return Response(
                {"detail": "You are not associated with any school."},
                status=status.HTTP_404_NOT_FOUND,
            )
        if request.user.role != "ADMIN":
            return Response(
                {"detail": "Only school admins can update school settings."},
                status=status.HTTP_403_FORBIDDEN,
            )
        serializer = SchoolSerializer(school, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
