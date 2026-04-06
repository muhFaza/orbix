"""ViewSet mixins for Orbix LMS."""


class SchoolFilterMixin:
    """Mixin for DRF viewsets that auto-filters querysets by the
    authenticated user's school.

    The model's queryset must have a ``school`` FK (directly or via a
    related path set in ``school_field``).

    Usage::

        class CourseViewSet(SchoolFilterMixin, viewsets.ModelViewSet):
            queryset = Course.objects.all()
            school_field = "school"  # default
    """

    school_field: str = "school"

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if user.is_authenticated and user.school_id:
            return qs.filter(**{self.school_field: user.school_id})
        return qs.none()
