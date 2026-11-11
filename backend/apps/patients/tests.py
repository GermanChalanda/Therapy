from datetime import date

import pytest
from django.urls import reverse
from rest_framework.test import APIClient

from apps.accounts.models import User

from .models import Patient

pytestmark = pytest.mark.django_db


@pytest.fixture
def physio():
    return User.objects.create_user(username="fisio", password="clave-segura-123")


@pytest.fixture
def client(physio):
    c = APIClient()
    c.force_authenticate(physio)
    return c


def test_folio_is_sequential_per_year(physio):
    a = Patient.objects.create(physio=physio, first_name="Ana", admission_date=date(2026, 3, 1))
    b = Patient.objects.create(physio=physio, first_name="Luis", admission_date=date(2026, 5, 1))
    c = Patient.objects.create(physio=physio, first_name="Eva", admission_date=date(2027, 1, 2))
    assert a.folio == "FT-2026-0001"
    assert b.folio == "FT-2026-0002"
    assert c.folio == "FT-2027-0001"


def test_folio_does_not_change_on_update(physio):
    p = Patient.objects.create(physio=physio, first_name="Ana")
    folio = p.folio
    p.first_name = "Ana María"
    p.save()
    p.refresh_from_db()
    assert p.folio == folio


@pytest.mark.parametrize(
    ("phone", "expected"),
    [
        ("656 123 4567", "526561234567"),
        ("+52 (656) 123-4567", "526561234567"),
        ("1 555 123 4567", "15551234567"),
        ("123", None),
        ("", None),
    ],
)
def test_whatsapp_number(physio, phone, expected):
    p = Patient(physio=physio, first_name="X", mobile_phone=phone)
    assert p.whatsapp_number == expected


def test_age_is_computed(physio):
    today = date.today()
    p = Patient(physio=physio, first_name="X", birth_date=date(today.year - 30, 1, 1))
    assert p.age in (29, 30)
    assert Patient(physio=physio, first_name="Y").age is None


def test_quick_create_requires_only_first_name(client):
    res = client.post(reverse("patient-list"), {"first_name": "Ana"}, format="json")
    assert res.status_code == 201
    assert res.data["folio"].startswith("FT-")
    assert res.data["status"] == "activo"


def test_list_only_shows_own_patients(client, physio):
    other = User.objects.create_user(username="otra", password="clave-segura-123")
    Patient.objects.create(physio=physio, first_name="Mía")
    Patient.objects.create(physio=other, first_name="Ajena")
    res = client.get(reverse("patient-list"))
    assert [p["first_name"] for p in res.data["results"]] == ["Mía"]


def test_search(client, physio):
    Patient.objects.create(physio=physio, first_name="Ana", chief_complaint="Dolor de rodilla")
    Patient.objects.create(physio=physio, first_name="Luis", chief_complaint="Lumbalgia")
    res = client.get(reverse("patient-list"), {"search": "rodilla"})
    assert [p["first_name"] for p in res.data["results"]] == ["Ana"]


def test_requires_authentication():
    res = APIClient().get(reverse("patient-list"))
    assert res.status_code == 403
