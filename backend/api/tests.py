from django.test import TestCase
from rest_framework.test import APIClient


class HelloEndpointTest(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_hello_returns_200(self):
        response = self.client.get("/api/hello/")
        self.assertEqual(response.status_code, 200)

    def test_hello_returns_expected_message(self):
        response = self.client.get("/api/hello/")
        self.assertEqual(response.json(), {"message": "Hello from Django"})
