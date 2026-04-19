from django.contrib.gis import admin

from .models import GolfCourse


@admin.register(GolfCourse)
class GolfCourseAdmin(admin.GISModelAdmin):
    list_display = ["name", "city", "state", "holes", "par", "is_active"]
    list_filter = ["state", "holes", "is_active"]
    search_fields = ["name", "city", "state"]
    prepopulated_fields = {"slug": ("name",)}
