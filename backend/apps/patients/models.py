import re
from datetime import date

from django.conf import settings
from django.db import models, transaction
from django.utils import timezone
from simple_history.models import HistoricalRecords

from apps.core.models import TimeStampedModel


class FolioCounter(models.Model):
    """Consecutivo de folios por año. Se bloquea la fila al generar uno nuevo."""

    year = models.PositiveIntegerField(unique=True)
    last = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name = "consecutivo de folio"
        verbose_name_plural = "consecutivos de folio"

    def __str__(self) -> str:
        return f"{self.year}: {self.last}"

    @classmethod
    def next_folio(cls, year: int) -> str:
        with transaction.atomic():
            counter, _ = cls.objects.select_for_update().get_or_create(year=year)
            counter.last += 1
            counter.save(update_fields=["last"])
        return f"{settings.PATIENT_FOLIO_PREFIX}-{year}-{counter.last:04d}"


class Patient(TimeStampedModel):
    """Datos de identificación y contacto (página 1 de su formato).

    Los antecedentes, la exploración y las sesiones viven en sus propias apps
    y apuntan a este modelo.
    """

    class Sex(models.TextChoices):
        FEMALE = "F", "Femenino"
        MALE = "M", "Masculino"
        OTHER = "O", "Otro / prefiere no decir"

    class MaritalStatus(models.TextChoices):
        SINGLE = "soltero", "Soltero(a)"
        MARRIED = "casado", "Casado(a)"
        UNION = "union_libre", "Unión libre"
        DIVORCED = "divorciado", "Divorciado(a)"
        WIDOWED = "viudo", "Viudo(a)"

    class Schooling(models.TextChoices):
        NONE = "ninguna", "Ninguna"
        PRIMARY = "primaria", "Primaria"
        SECONDARY = "secundaria", "Secundaria"
        HIGH_SCHOOL = "preparatoria", "Preparatoria"
        TECHNICAL = "tecnica", "Carrera técnica"
        BACHELOR = "licenciatura", "Licenciatura"
        POSTGRAD = "posgrado", "Posgrado"

    class Status(models.TextChoices):
        ACTIVE = "activo", "Activo"
        PAUSED = "pausa", "En pausa"
        DISCHARGED = "alta", "Alta"

    physio = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="patients",
        verbose_name="fisioterapeuta",
    )
    folio = models.CharField("folio", max_length=20, unique=True, editable=False)
    admission_date = models.DateField("fecha de ingreso", default=timezone.localdate)

    first_name = models.CharField("nombre(s)", max_length=80)
    last_name = models.CharField("apellidos", max_length=120, blank=True)
    sex = models.CharField("sexo", max_length=1, choices=Sex.choices, blank=True)
    birth_date = models.DateField("fecha de nacimiento", null=True, blank=True)

    mobile_phone = models.CharField("celular (WhatsApp)", max_length=20, blank=True)
    other_phone = models.CharField("otro teléfono", max_length=20, blank=True)
    email = models.EmailField("correo", blank=True)

    marital_status = models.CharField(
        "estado civil", max_length=12, choices=MaritalStatus.choices, blank=True
    )
    occupation = models.CharField("ocupación", max_length=120, blank=True)
    schooling = models.CharField(
        "escolaridad", max_length=12, choices=Schooling.choices, blank=True
    )

    emergency_contact = models.CharField("contacto de emergencia", max_length=120, blank=True)
    emergency_phone = models.CharField("teléfono de emergencia", max_length=20, blank=True)

    chief_complaint = models.CharField("motivo de consulta", max_length=200, blank=True)
    status = models.CharField("estado", max_length=8, choices=Status.choices, default=Status.ACTIVE)

    history = HistoricalRecords()

    class Meta:
        verbose_name = "paciente"
        verbose_name_plural = "pacientes"
        ordering = ["first_name", "last_name"]
        indexes = [models.Index(fields=["physio", "status"])]

    def __str__(self) -> str:
        return f"{self.full_name} ({self.folio})"

    def save(self, *args, **kwargs):
        if not self.folio:
            year = (self.admission_date or timezone.localdate()).year
            self.folio = FolioCounter.next_folio(year)
        super().save(*args, **kwargs)

    @property
    def full_name(self) -> str:
        return f"{self.first_name} {self.last_name}".strip()

    @property
    def age(self) -> int | None:
        if not self.birth_date:
            return None
        today = date.today()
        before_birthday = (today.month, today.day) < (self.birth_date.month, self.birth_date.day)
        return today.year - self.birth_date.year - before_birthday

    @property
    def whatsapp_number(self) -> str | None:
        """Número en formato internacional para enlaces wa.me (México por defecto)."""
        digits = re.sub(r"\D", "", self.mobile_phone or "")
        if len(digits) == 10:
            return f"52{digits}"
        if len(digits) >= 11:
            return digits
        return None
