from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import GolfCourseViewSet

router = DefaultRouter()
router.register(r"courses", GolfCourseViewSet, basename="course")

urlpatterns = [
    path("v1/", include(router.urls)),
]
