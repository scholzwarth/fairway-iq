from rest_framework import serializers

from .models import GolfCourse


class GolfCourseListSerializer(serializers.ModelSerializer):
    class Meta:
        model = GolfCourse
        fields = [
            "id",
            "name",
            "slug",
            "city",
            "state",
            "holes",
            "par",
            "green_fee_min",
            "green_fee_max",
            "rating",
        ]


class GolfCourseDetailSerializer(serializers.ModelSerializer):
    latitude = serializers.SerializerMethodField()
    longitude = serializers.SerializerMethodField()

    class Meta:
        model = GolfCourse
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "address",
            "city",
            "state",
            "zip_code",
            "phone",
            "website",
            "latitude",
            "longitude",
            "holes",
            "par",
            "yardage",
            "green_fee_min",
            "green_fee_max",
            "rating",
            "is_active",
            "created_at",
            "updated_at",
        ]

    def get_latitude(self, obj):
        return obj.location.y if obj.location else None

    def get_longitude(self, obj):
        return obj.location.x if obj.location else None
