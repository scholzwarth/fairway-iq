from django.contrib.gis.db import models as gis_models
from django.db import models


class TimeStampedModel(models.Model):
    """Abstract base model with created/updated timestamps."""

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class GolfCourse(TimeStampedModel):
    """A public golf course."""

    name = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True)
    description = models.TextField(blank=True)
    address = models.CharField(max_length=500)
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    zip_code = models.CharField(max_length=20)
    phone = models.CharField(max_length=20, blank=True)
    website = models.URLField(blank=True)
    location = gis_models.PointField(geography=True, null=True, blank=True)
    holes = models.PositiveIntegerField(default=18)
    par = models.PositiveIntegerField(null=True, blank=True)
    yardage = models.PositiveIntegerField(null=True, blank=True)
    green_fee_min = models.DecimalField(
        max_digits=8, decimal_places=2, null=True, blank=True
    )
    green_fee_max = models.DecimalField(
        max_digits=8, decimal_places=2, null=True, blank=True
    )
    rating = models.DecimalField(
        max_digits=3, decimal_places=1, null=True, blank=True
    )
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name
