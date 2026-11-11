from django.db import models


class TimeStampedModel(models.Model):
    """Base abstracta: fecha de creación y de última modificación."""

    created_at = models.DateTimeField("creado", auto_now_add=True)
    updated_at = models.DateTimeField("actualizado", auto_now=True)

    class Meta:
        abstract = True
