"""Crea datos de demostración para probar la app en local.

    uv run python manage.py seed_demo

Solo funciona con DEBUG=True. Los pacientes son ficticios.
"""

from datetime import date

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from apps.accounts.models import User
from apps.patients.models import Patient

DEMO_USERNAME = "fisio"
DEMO_PASSWORD = "consultorio-demo"

DEMO_PATIENTS = [
    {
        "first_name": "Mariana",
        "last_name": "Torres Ríos",
        "sex": "F",
        "birth_date": date(1991, 4, 12),
        "mobile_phone": "6561234567",
        "occupation": "Maestra",
        "chief_complaint": "Dolor de rodilla derecha al subir escaleras",
    },
    {
        "first_name": "Jorge",
        "last_name": "Medina Salas",
        "sex": "M",
        "birth_date": date(1978, 9, 3),
        "mobile_phone": "6567654321",
        "occupation": "Chofer",
        "chief_complaint": "Lumbalgia mecánica",
    },
    {
        "first_name": "Lucía",
        "last_name": "Hernández",
        "sex": "F",
        "birth_date": date(2001, 1, 25),
        "mobile_phone": "6569990011",
        "occupation": "Estudiante · voleibol",
        "chief_complaint": "Esguince de tobillo izquierdo",
    },
    {
        "first_name": "Roberto",
        "last_name": "Ávila",
        "sex": "M",
        "birth_date": date(1962, 6, 30),
        "occupation": "Jubilado",
        "chief_complaint": "Hombro doloroso, postquirúrgico manguito rotador",
        "status": Patient.Status.PAUSED,
    },
    {
        "first_name": "Sofía",
        "last_name": "Cárdenas",
        "sex": "F",
        "birth_date": date(1995, 11, 8),
        "mobile_phone": "6561112233",
        "occupation": "Diseñadora",
        "chief_complaint": "Cervicalgia por postura en computadora",
        "status": Patient.Status.DISCHARGED,
    },
]


class Command(BaseCommand):
    help = "Crea un usuario y pacientes de demostración (solo en desarrollo)."

    def handle(self, *args, **options):
        if not settings.DEBUG:
            raise CommandError("seed_demo solo se puede usar con DEBUG=True.")

        user, created = User.objects.get_or_create(
            username=DEMO_USERNAME,
            defaults={"first_name": "Fisio", "last_name": "Demo", "is_staff": True},
        )
        if created:
            user.set_password(DEMO_PASSWORD)
            user.save()

        new = 0
        for data in DEMO_PATIENTS:
            _, was_created = Patient.objects.get_or_create(
                physio=user,
                first_name=data["first_name"],
                last_name=data["last_name"],
                defaults=data,
            )
            new += was_created

        self.stdout.write(
            self.style.SUCCESS(
                f"Listo. Usuario: {DEMO_USERNAME} / {DEMO_PASSWORD} - pacientes nuevos: {new}"
            )
        )
