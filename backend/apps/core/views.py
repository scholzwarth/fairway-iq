from rest_framework import viewsets
from rest_framework.permissions import AllowAny

from .models import GolfCourse
from .serializers import GolfCourseDetailSerializer, GolfCourseListSerializer


class GolfCourseViewSet(viewsets.ReadOnlyModelViewSet):
    """API endpoint for browsing golf courses."""

    queryset = GolfCourse.objects.filter(is_active=True)
    permission_classes = [AllowAny]
    lookup_field = "slug"
    filterset_fields = ["state", "holes"]
    search_fields = ["name", "city", "state"]
    ordering_fields = ["name", "rating", "green_fee_min"]

    def get_serializer_class(self):
        if self.action == "list":
            return GolfCourseListSerializer
        return GolfCourseDetailSerializer
