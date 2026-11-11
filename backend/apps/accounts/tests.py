import pytest
from django.urls import reverse
from rest_framework.test import APIClient

from .models import User

pytestmark = pytest.mark.django_db


@pytest.fixture
def user():
    return User.objects.create_user(
        username="fisio", password="clave-segura-123", first_name="Ana", last_name="López"
    )


def test_login_me_logout_flow(user):
    c = APIClient(enforce_csrf_checks=True)
    token = c.get(reverse("auth-csrf")).data["csrfToken"]

    res = c.post(
        reverse("auth-login"),
        {"username": "fisio", "password": "clave-segura-123"},
        format="json",
        HTTP_X_CSRFTOKEN=token,
    )
    assert res.status_code == 200
    assert res.data["display_name"] == "Ana López"

    assert c.get(reverse("auth-me")).status_code == 200

    token = c.cookies["csrftoken"].value
    assert c.post(reverse("auth-logout"), HTTP_X_CSRFTOKEN=token).status_code == 204
    assert c.get(reverse("auth-me")).status_code == 403


def test_login_wrong_password(user):
    c = APIClient()
    res = c.post(reverse("auth-login"), {"username": "fisio", "password": "mal"}, format="json")
    assert res.status_code == 400


def test_login_requires_csrf(user):
    c = APIClient(enforce_csrf_checks=True)
    res = c.post(
        reverse("auth-login"),
        {"username": "fisio", "password": "clave-segura-123"},
        format="json",
    )
    assert res.status_code == 403
