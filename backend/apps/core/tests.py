from django.test import TestCase

from .models import GolfCourse


class GolfCourseModelTest(TestCase):
    def test_create_golf_course(self):
        course = GolfCourse.objects.create(
            name="Test Golf Course",
            slug="test-golf-course",
            address="123 Fairway Dr",
            city="Austin",
            state="TX",
            zip_code="78701",
            holes=18,
            par=72,
        )
        self.assertEqual(str(course), "Test Golf Course")
        self.assertTrue(course.is_active)
